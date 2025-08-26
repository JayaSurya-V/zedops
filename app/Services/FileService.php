<?php

namespace App\Services;

use App\Models\DocumentProjectFolder;
use App\Models\File;
use Illuminate\Support\Facades\Auth;

class FileService {
	public function getRoot() {
		return File::query()->whereIsRoot()->where('created_by', Auth::id())->firstOrFail();
	}

	public function getProjectRoot($path, $created_by) {
		return File::query()->where('path', $path)->where('created_by', $created_by)->firstOrFail();
	}
	public function getFilesFolders($folder) {
		return File::query()->where('created_by', Auth::id())->where('path', $folder)->firstOrFail();
	}
	public function getFolders($folder, $created_by) {
		return File::query()->where('created_by', $created_by)->where('path', $folder)->firstOrFail();
	}

	public function getFiles() {
		return File::query()
			->select('files.*')
			->with('starred')
			->where('created_by', Auth::id())
			->where('_lft', '!=', 1)
			->orderBy('is_folder', 'desc')
			->orderBy('files.created_at', 'desc')
			->orderBy('files.id', 'desc');
	}

	public function handleCreateFolder($parent, $data) {
		if (!$parent) {
			$parent = $this->getRoot();
		} elseif (is_numeric($parent)) {
			$parent = File::findOrFail($parent);
		}
		$file = new File();
		$file->is_folder = 1;
		$file->created_by = Auth::id();
		$file->updated_by = Auth::id();
		$file->name = $data['name'];
		$parent->appendNode($file);
		return $file;
	}

	public function handleCreateProjectFolder($parent, $data, $created_by) {
		if (!$parent) {
			$parent = $this->getProjectRoot($data['path'], $created_by);
		} elseif (is_numeric($parent)) {
			$parent = File::findOrFail($parent);
		}
		$file = new File();
		$file->is_folder = 1;
		$file->created_by = Auth::id();
		$file->updated_by = Auth::id();
		$file->name = $data['name'];
		$parent->appendNode($file);
		return $file;
	}

	public function storeProjectFolder($fileId, $projectId) {
		return DocumentProjectFolder::create([
			'file_id' => $fileId,
			'project_id' => $projectId,
		]);
	}
}
