<?php

namespace App\Http\Controllers;

use App\Services\FileService;

use App\Http\Requests\AddToFavouritesRequest;
use App\Http\Requests\FilesActionRequest;
use App\Http\Requests\ShareFilesRequest;
use App\Http\Requests\StoreFileRequest;
use App\Http\Requests\StoreFolderRequest;
use App\Http\Requests\TrashFilesRequest;
use App\Http\Resources\FileResource;
use App\Models\File;
use App\Models\FileShare;
use App\Models\StarredFile;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

use App\Services\S3Service;
use Illuminate\Validation\Rule;

class FileController extends Controller {
	protected $fileService;
	protected $s3;
	public function __construct(FileService $fileService, S3Service $s3) {
		$this->fileService = $fileService;
		$this->s3 = $s3;
	}

	public function myFiles(Request $request, string $folder = null) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$search = $request->get('search');

		if ($folder) {
			$folder = $this->fileService->getFilesFolders($folder);
		}
		if (!$folder) {
			$folder = $this->fileService->getRoot();
		}

		$favourites = (int) $request->get('favourites');

		$query = $this->fileService->getFiles();

		if ($search) {
			$query->where('name', 'like', "%$search%");
		} else {
			$query->where('parent_id', $folder->id);
		}

		if ($favourites === 1) {
			$query
				->join('starred_files', 'starred_files.file_id', '=', 'files.id')
				->where('starred_files.user_id', Auth::id());
		}
		$files = $query->paginate(10);

		$files = FileResource::collection($files);

		if ($request->wantsJson()) {
			return $files;
		}
		Log::info($folder->ancestors);
		Log::info($folder);
		$ancestors = FileResource::collection([...$folder->ancestors, $folder]);

		$folder = new FileResource($folder);

		return Inertia::render('Document/Index', [
			'files' => $files,
			'folder' => $folder,
			'ancestors' => $ancestors,
		]);
	}

	public function getProjectFiles(Request $request) {
		try {
			$childFolder = $request['is_folder'] ?? 0;
			$created_by = $request['created_by'];
			$path = $request['path'];
			if ($path && $created_by) {
				$folder = $this->fileService->getFolders($path, $created_by);
			}
			if (!$path || !$created_by) {
				$folder = $this->fileService->getFilesFolders($path);
			}
			$query = File::query()
				->select('files.*')
				->with('starred')
				->where('created_by', Auth::id())
				->where('_lft', '!=', 1)
				->orderBy('is_folder', 'desc')
				->orderBy('files.created_at', 'desc')
				->orderBy('files.id', 'desc');
			$folder = new FileResource($folder);
			$ancestors = FileResource::collection([...$folder->ancestors, $folder]);
			$sharedFiles = File::getSharedWithMe();
			if ($folder) {
				$query->where('parent_id', $folder->id);
			}
			if ($childFolder) {
				$sharedFiles->where('parent_id', $folder->id);
			}
			$files = FileResource::collection([...$sharedFiles->get(), ...$query->get()]);
			return response()->json(['folder' => $folder, 'files' => $files, 'ancestors' => $ancestors]);
		} catch (\Exception $e) {
			Log::error('Error getting project files: ' . $e->getMessage());
			return response()->json(['error' => 'Failed to get project files'], 500);
		}
	}

	public function createFolder(StoreFolderRequest $request) {
		try {
			$user = Auth::user();
			if ($user->hasPermissionTo('documents.none')) {
				return redirect()->route('404');
			}
			$data = $request->validated();
			$parent = $request->parent;
			$this->fileService->handleCreateFolder($parent, $data);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error('Error creating folder: ' . $e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function createProjectFolder(Request $request) {
		try {
			$created_by = (int) $request['created_by'];
			$validated = $request->validate([
				'name' => [
					'required',
					Rule::unique('files', 'name')->where(function ($query) use ($created_by) {
						return $query->where('created_by', Auth::id());
					}),
				],
				'path' => 'required',
				'created_by' => 'required',
				'parent_id' => 'required',
			]);
			$user = Auth::user();
			if ($user->hasPermissionTo('documents.none')) {
				return redirect()->route('404');
			}
			$data = $validated;
			$parent = $request->parent;
			$this->fileService->handleCreateProjectFolder($parent, $data, $created_by);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error('Error creating folder: ' . $e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	private function getRoot() {
		return File::query()->whereIsRoot()->where('created_by', Auth::id())->firstOrFail();
	}

	public function store(StoreFileRequest $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$data = $request->validated();
		$parent = $request->parent;
		$user = $request->user();
		$fileTree = $request->file_tree;

		if (!$parent) {
			$parent = $this->getRoot();
		}

		if (!empty($fileTree)) {
			$this->saveFileTree($fileTree, $parent, $user);
		} else {
			foreach ($data['files'] as $file) {
				/** @var \Illuminate\Http\UploadedFile $file */

				$this->saveFile($file, $user, $parent);
			}
		}
	}
	public function storeProjectFile(Request $request) {
		$validated = $request->validate([
			'files.*' => ['required', 'file'],
			'parent_id' => 'required',
			'path' => 'required',
			'created_by' => 'nullable',
		]);
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$parent = $this->fileService->getFilesFolders($validated['path']);
		foreach ($validated['files'] as $file) {
			/** @var \Illuminate\Http\UploadedFile $file */

			$this->saveFile($file, $user, $parent);
		}
	}

	public function saveFileTree($fileTree, $parent, $user) {
		foreach ($fileTree as $name => $file) {
			if (is_array($file)) {
				$folder = new File();
				$folder->is_folder = 1;
				$folder->name = $name;
				$folder->created_by = Auth::id();
				$folder->updated_by = Auth::id();

				$parent->appendNode($folder);
				$this->saveFileTree($file, $folder, $user);
			} else {
				$this->saveFile($file, $user, $parent);
			}
		}
	}

	private function saveFile($file, $user, $parent): void {
		// $path = $file->store('/files/' . $user->id, 'local');
		$path = $this->s3->storeAttachmentInS3(
			$file,
			$file->getClientOriginalName(),
			'project-attachment/' . $user->id,
		);
		$model = new File();
		$model->storage_path = $path;
		$model->is_folder = false;
		$model->name = $file->getClientOriginalName();
		$model->mime = $file->getMimeType();
		$model->size = $file->getSize();
		$model->created_by = Auth::id();
		$model->updated_by = Auth::id();
		// $model->uploaded_on_cloud = 0;

		$parent->appendNode($model);

		// UploadFileToCloudJob::dispatch($model);
	}

	public function destroy(FilesActionRequest $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$data = $request->validated();
		$parent = $request->parent;
		if ($data['all']) {
			$children = $parent->children;

			foreach ($children as $child) {
				$child->moveToTrash();
			}
		} else {
			foreach ($data['ids'] ?? [] as $id) {
				$file = File::find($id);
				if ($file) {
					$file->moveToTrash();
				}
			}
		}

		return to_route('myFiles', ['folder' => $parent->path]);
	}

	public function projectDestroy(Request $request) {
		$validated = $request->validate([
			'all' => 'nullable|bool',
			'ids.*' => [
				Rule::exists('files', 'id'),
				function ($attribute, $id, $fail) {
					$file = File::query()
						->leftJoin('file_shares', 'file_shares.file_id', 'files.id')
						->where('files.id', $id)
						->where(function ($query) {
							/** @var $query \Illuminate\Database\Query\Builder */
							$query->where('files.created_by', Auth::id())->orWhere('file_shares.user_id', Auth::id());
						})
						->first();

					if (!$file) {
						$fail('Invalid ID "' . $id . '"');
					}
				},
			],
		]);
		$s3_folder = 'project-attachment';
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$data = $validated;
		$parent = $request->parent;
		if ($data['all'] && $parent) {
			$children = $parent->children;

			foreach ($children as $child) {
				$child->deleteForever();
				$this->s3->deleteAttachmentFromS3($child->storage_path, $s3_folder);
			}
		} else {
			foreach ($data['ids'] ?? [] as $id) {
				$file = File::find($id);
				if ($file) {
					$file->deleteForever();
					$this->s3->deleteAttachmentFromS3($file->storage_path, $s3_folder);
				}
			}
		}

		return redirect()->back();
	}

	public function trash(Request $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$search = $request->get('search');
		$query = File::onlyTrashed()
			->where('created_by', Auth::id())
			->orderBy('is_folder', 'desc')
			->orderBy('deleted_at', 'desc')
			->orderBy('files.id', 'desc');

		if ($search) {
			$query->where('name', 'like', "%$search%");
		}

		$files = $query->paginate(10);

		$files = FileResource::collection($files);

		if ($request->wantsJson()) {
			return $files;
		}

		return Inertia::render('Document/Trash/Index', [
			'files' => $files,
		]);
	}

	public function download(FilesActionRequest $request) {
		try {
			$user = Auth::user();
			if ($user->hasPermissionTo('documents.none')) {
				return redirect()->route('404');
			}
			$data = $request->validated();
			$parent = $request->parent;
			$all = $data['all'] ?? false;
			$ids = $data['ids'] ?? [];

			if (!$all && empty($ids)) {
				return [
					'message' => 'Please select files to download',
				];
			}

			if ($all) {
				$url = $this->createZip($parent->children);
				$filename = $parent->name . '.zip';
			} else {
				[$url, $filename] = $this->getDownloadUrl($ids, $parent->name);
			}

			return [
				'url' => $url,
				'filename' => $filename,
			];
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return [
				'message' => $e->getMessage(),
			];
		}
	}

	public function createZip($files): string {
		$zipPath = 'zip/' . Str::random() . '.zip';
		$publicPath = "$zipPath";
		Log::info($publicPath);

		// Create a temporary file for the zip
		$tempZipFile = tempnam(sys_get_temp_dir(), 'zip_');

		$zip = new \ZipArchive();
		if ($zip->open($tempZipFile, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) === true) {
			$this->addFilesToZip($zip, $files);
			$zip->close();

			// Upload the zip file to S3
			Storage::disk('s3')->put($zipPath, file_get_contents($tempZipFile), 'public');

			// Clean up the temporary file
			unlink($tempZipFile);
		}

		// Generate a pre-signed URL for the zip file
		$s3Url = Storage::disk('s3')->temporaryUrl($zipPath, now()->addMinutes(30));

		return $s3Url;
	}

	private function addFilesToZip($zip, $files, $ancestors = '') {
		foreach ($files as $file) {
			if ($file->is_folder) {
				$this->addFilesToZip($zip, $file->children, $ancestors . $file->name . '/');
			} else {
				try {
					// Create a temporary file
					$tempFile = tempnam(sys_get_temp_dir(), 'zip_');

					// Get content from S3
					$s3Key = $this->s3->extractFilenameFromUrl($file->storage_path, 'project-attachment/' . Auth::id());
					$fileContents = Storage::disk('s3')->get($s3Key);

					// Write content to temp file
					file_put_contents($tempFile, $fileContents);

					// Add temp file to zip
					$zip->addFile($tempFile, $ancestors . $file->name);

					// Register the temp file for deletion after zip is closed
					register_shutdown_function(function () use ($tempFile) {
						if (file_exists($tempFile)) {
							unlink($tempFile);
						}
					});
				} catch (\Exception $e) {
					Log::error('Failed to add file to zip: ' . $e->getMessage());
					continue;
				}
			}
		}
	}

	private function getDownloadUrl(array $ids, $zipName) {
		if (count($ids) === 1) {
			$file = File::find($ids[0]);
			if ($file->is_folder) {
				if ($file->children->count() === 0) {
					return [
						'message' => 'The folder is empty',
					];
				}
				$url = $this->createZip($file->children);
				$filename = $file->name . '.zip';
			} else {
				$s3Key = $this->s3->extractFilenameFromUrl($file->storage_path, 'project-attachment/' . Auth::id());
				$url = Storage::disk('s3')->temporaryUrl($s3Key, now()->addMinutes(30));
				$filename = $file->name;
				Log::debug('Generated S3 download URL: ' . $url);
			}
		} else {
			$files = File::query()->whereIn('id', $ids)->get();
			$url = $this->createZip($files);
			$filename = $zipName . '.zip';
		}

		return [$url, $filename];
	}

	public function restore(TrashFilesRequest $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$data = $request->validated();
		if ($data['all']) {
			$children = File::onlyTrashed()->get();
			foreach ($children as $child) {
				$child->restore();
			}
		} else {
			$ids = $data['ids'] ?? [];
			$children = File::onlyTrashed()->whereIn('id', $ids)->get();
			foreach ($children as $child) {
				$child->restore();
			}
		}

		return to_route('trash');
	}

	public function deleteForever(TrashFilesRequest $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$data = $request->validated();
		if ($data['all']) {
			$children = File::onlyTrashed()->get();
			foreach ($children as $child) {
				$child->deleteForever();
			}
		} else {
			$ids = $data['ids'] ?? [];
			$children = File::onlyTrashed()->whereIn('id', $ids)->get();
			foreach ($children as $child) {
				$child->deleteForever();
			}
		}

		return to_route('trash');
	}

	public function share(ShareFilesRequest $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$data = $request->validated();
		$parent = $request->parent;

		$all = $data['all'] ?? false;
		$email = $data['email'] ?? false;
		$ids = $data['ids'] ?? [];

		if (!$all && empty($ids)) {
			return [
				'message' => 'Please select files to share',
			];
		}

		$user = User::query()->where('email', $email)->first();

		if (!$user) {
			return redirect()->back();
		}

		if ($all && $parent) {
			$files = $parent->children;
		} else {
			$files = File::find($ids);
		}

		$data = [];
		$ids = Arr::pluck($files, 'id');
		$existingFileIds = FileShare::query()
			->whereIn('file_id', $ids)
			->where('user_id', $user->id)
			->get()
			->keyBy('file_id');

		foreach ($files as $file) {
			if ($existingFileIds->has($file->id)) {
				continue;
			}
			$data[] = [
				'file_id' => $file->id,
				'user_id' => $user->id,
				'created_at' => Carbon::now(),
				'updated_at' => Carbon::now(),
			];
		}
		FileShare::insert($data);

		// Mail::to($user)->send(new ShareFilesMail($user, Auth::user(), $files));

		return redirect()->back();
	}

	public function addToFavourites(AddToFavouritesRequest $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$data = $request->validated();

		$id = $data['id'];
		$file = File::find($id);
		$user_id = Auth::id();

		$starredFile = StarredFile::query()->where('file_id', $file->id)->where('user_id', $user_id)->first();

		if ($starredFile) {
			$starredFile->delete();
		} else {
			StarredFile::create([
				'file_id' => $file->id,
				'user_id' => $user_id,
				'created_at' => Carbon::now(),
				'updated_at' => Carbon::now(),
			]);
		}

		return redirect()->back();
	}

	public function sharedWithMe(Request $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$search = $request->get('search');
		$query = File::getSharedWithMe();

		if ($search) {
			$query->where('name', 'like', "%$search%");
		}

		$files = $query->paginate(10);

		$files = FileResource::collection($files);

		if ($request->wantsJson()) {
			return $files;
		}

		return Inertia::render('Document/SharedWithMe/Index', props: compact('files'));
	}

	public function sharedByMe(Request $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}
		$search = $request->get('search');
		$query = File::getSharedByMe();

		if ($search) {
			$query->where('name', 'like', "%$search%");
		}

		$files = $query->paginate(10);
		$files = FileResource::collection($files);

		if ($request->wantsJson()) {
			return $files;
		}

		return Inertia::render('Document/SharedByMe/Index', compact('files'));
	}

	public function recent(Request $request) {
		$user = Auth::user();
		if ($user->hasPermissionTo('documents.none')) {
			return redirect()->route('404');
		}

		$search = $request->get('search');
		$query = File::query()
			->select('files.*')
			->with('starred')
			->where('created_by', Auth::id())
			->where('_lft', '!=', 1)
			->orderBy('updated_at', 'desc')
			->orderBy('files.id', 'desc')
			->limit(50);

		if ($search) {
			$query->where('name', 'like', "%$search%");
		}

		$files = $query->paginate(10);
		$files = FileResource::collection($files);

		if ($request->wantsJson()) {
			return $files;
		}

		return Inertia::render('Document/Recent/Index', compact('files'));
	}
}
