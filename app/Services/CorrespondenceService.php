<?php

namespace App\Services;

use App\Http\Resources\RequestCommentResource;
use App\Http\Resources\RequestsResource;
use App\Http\Resources\RequestTypeTemplateResource;
use App\Http\Resources\RequestTypeTemplatesResource;
use App\Repository\CorrespondenceRepository;
use App\Repository\ProjectRepository;
use App\Repository\UserRepository;
use App\Services\NotificationService;
use App\Services\S3Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CorrespondenceService
{
	protected $correspondenceRepository;
	protected $projectRepository;
	protected $userRepository;
	protected $s3Service;
	protected $notificationService;
	public function __construct(
		CorrespondenceRepository $correspondenceRepository,
		ProjectRepository $projectRepository,
		UserRepository $userRepository,
		S3Service $s3Service,
		NotificationService $notificationService,
	) {
		$this->correspondenceRepository = $correspondenceRepository;
		$this->projectRepository = $projectRepository;
		$this->userRepository = $userRepository;
		$this->s3Service = $s3Service;
		$this->notificationService = $notificationService;
	}
	private $TEMPLATES = [
		['id' => 1, 'name' => 'Material Request', 'numberPrefix' => 'MR'],
		['id' => 2, 'name' => 'Notice of Delay', 'numberPrefix' => 'ND'],
	];
	public function handleGetRequestTypes($param)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$requestTypes = $this->correspondenceRepository->handleGetRequestTypes($start, $limit);
		$projectCount = $this->projectRepository->findAllProjectsCount();
		return [
			'requestTypes' => RequestTypeTemplateResource::collection($requestTypes),
			'projectCount' => $projectCount,
		];
	}

	public function handleStoreCustomRequestType(Request $request)
	{

		$user = Auth::user();
		$validated = $request->validate([
			'name' => 'required|string|max:255',
			'number_prefix' => 'required|string|max:255',
			'dynamic_section_fields' => 'nullable|array',
			'request_type_id' => 'required|numeric|exists:request_types,id',
		]);
		$requestId = substr(Str::uuid(), 0, 4);
		$data = [
			'name' => $validated['name'],
			'request_id' => $requestId,
			'number_prefix' => strtoupper($validated['number_prefix']),
			'dynamic_section_fields' => json_encode($validated['dynamic_section_fields'] ?? []),
			'created_by' => $user->id,
			'updated_by' => $user->id,
			'request_type_id' => $validated['request_type_id'],
		];
		return $this->correspondenceRepository->storeRequestTemplate($data);
	}

	public function handleUpdateCustomRequestType(Request $request)
	{
		$user = Auth::user();
		$validated = $request->validate([
			'request_id' => 'required',
			'name' => 'required|string|max:255',
			'number_prefix' => 'required|string|max:255',
			'dynamic_section_fields' => 'required|array',
		]);
		$data = [
			'dynamic_section_fields' => $validated['dynamic_section_fields'],
			'updated_by' => $user->id,
		];
		return $this->correspondenceRepository->handleUpdateRequestType($validated['request_id'], $data);
	}

	public function handleGetRequestTypeFieldSets($id)
	{
		$requestTypeResource = $this->correspondenceRepository->handleGetRequestTypeFieldSets($id);
		return [
			'id' => $requestTypeResource->id,
			'request_id' => $requestTypeResource->request_id,
			'name' => $requestTypeResource->name,
			'number_prefix' => $requestTypeResource->number_prefix,
			'projects_assigned' => $requestTypeResource->RequestTemplateProjects->count(),
			'project_lists' => $requestTypeResource->RequestTemplateProjects->pluck('project_id')->toArray(),
			'dynamic_section_fields' => $requestTypeResource->dynamic_section_fields
				? json_decode($requestTypeResource->dynamic_section_fields)
				: null,
			'request_type_slug' => $requestTypeResource->requestType->slug,
			'request_type_id' => $requestTypeResource->requestType->id,
		];
	}

	public function handleDeleteCustomRequestType($id)
	{
		return $this->correspondenceRepository->handleDeleteRequestType($id);
	}

	public function handleAssignProject($request)
	{
		$validated = $request->validate([
			'selectedProject' => 'nullable|array',
			'selectedTemplateId' => 'required|exists:request_templates,id',
		]);
		$validated['created_by'] = Auth::id();
		return $this->correspondenceRepository->assignProject($validated);
	}

	public function handleGetProjectRequestTemplate($projectId, $param)
	{
		[$start, $end] = explode('-', $param['limit']);
		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$requestTemplate = $this->correspondenceRepository->getProjectRequestTemplate($projectId, $start, $limit);
		$requestTemplate = RequestTypeTemplatesResource::collection($requestTemplate);
		return $requestTemplate;
	}

	public function getRequestById($id)
	{
		$request = $this->correspondenceRepository->handleGetRequestById($id);
		$destructuredDynamicFields = json_decode($request->dynamic_fields ?? '[]');
		$dynamicFields = $destructuredDynamicFields->dynamicSectionFields;
		$notificationUsersData = $destructuredDynamicFields->notificationUsersData;
		return [
			'id' => $request->id,
			'request_id' => $request->request_id,
			'request_name' => $request->name,
			'number_prefix' => $request->number_prefix,
			'projectId' => $request->project->id,
			'comments' => $request->comments,
			'attachments' => json_decode($request->attachments ?? '[]'),
			'dynamic_fields' => $dynamicFields,
			'notification_users_data' => $notificationUsersData,
			'project_name' => $request->project->project_id . ' - ' . $request->project->project_name,
			'status' => $request->status,
			'created_by' => $request->created_by,
			'creator' => $request->creator->name,
			'updater' => $request->updater->name,
			'created_at' => \Carbon\Carbon::parse($request->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($request->updated_at)->format('M j, Y h:i A'),
		];
	}

	public function getRequestTemplate($id)
	{
		$template = $this->correspondenceRepository->getTemplate($id);
		return [
			'id' => $template->id,
			'request_id' => $template->request_id,
			'request_type_id' => $template->request_type_id,
			'name' => $template->name,
			'number_prefix' => $template->number_prefix,
			'projects_assigned' => $template->RequestTemplateProjects->count(),
			'project_lists' => $template->RequestTemplateProjects->pluck('project_id')->toArray(),
			'description' => $template->description,
			'attachments' => $template->attachments,
			'dynamic_section_fields' => $template->dynamic_section_fields
				? json_decode($template->dynamic_section_fields)
				: null,
			'status' => $template->status,
			'created_by' => $template->creator->name,
			'updated_by' => $template->updater->name,
			'created_at' => $template->created_at->diffForHumans(),
			'updated_at' => $template->updated_at->diffForHumans(),
		];
	}

	private function getUniqueEnabledUserIds($sendNotificationUsersData)
	{
		return array_unique(
			array_filter(
				array_reduce(
					$sendNotificationUsersData,
					function ($carry, $item) {
						if ($item['enable']) {
							$carry = array_merge($carry, $item['userIds']);
						}

						return $carry;
					},
					[],
				),
				function ($userId) {
					return $userId !== null && $userId !== '';
				},
			),
		);
	}

	public function handleSendNotification($sendNotificationUsersData, $requestName, $requestId)
	{
		$uniqueUserIds = $this->getUniqueEnabledUserIds($sendNotificationUsersData);
		$userName = Auth::user()->name;
		Log::info('notification request initialized');
		$this->notificationService->handleCreateNotificationForMultipleUserCustom([
			'type' => 'request',
			'title' => 'New have assigned to ' . $requestName,
			'description' => 'You have been assigned to the request "' . $requestName . '" by ' . $userName,
			'url' => route('requests.view', $requestId),
			'user_id' => $uniqueUserIds,
		]);
		Log::info('notification request sent');
	}

	public function handleStoreRequest($request)
	{

		$validated = $request->validate([
			'data.request_id' => 'required|string',
			'data.request_type_id' => 'required|numeric',
			'data.name' => 'required|string',
			'data.number_prefix' => 'required|string',
			'data.description' => 'nullable|string',
			'data.attachments' => 'nullable|array',
			'data.status' => 'required|string',
			'data.dynamic_section_fields' => 'nullable|array',
			'data.projectId' => 'required|numeric',
			'data.notification_users_data' => 'nullable|array',

		]);

		$attachments = [];
		if ($validated['data']['attachments']) {
			foreach ($validated['data']['attachments'] as $attachment) {
				$filename = $this->s3Service->generateUniqueFilename($attachment['file']);
				Log::info($attachment['file']->getClientOriginalName());

				$path = $this->s3Service->storeAttachmentInS3(
					$attachment['file'],
					$filename,
					'correspondence-attachments',
				);
				Log::info('file added s3');
				$attachments[] = [
					'path' => $path,
					'filename' => $attachment['file']->getClientOriginalName(),
					'url' => $this->s3Service->generateS3Url($path),
					'size' => $attachment['file']->getSize(),
					'mime_type' => $attachment['file']->getMimeType(),
				];
			}
		}
		$currentUser = Auth::id();

		$bindDynamicSectionFields = [
			'dynamicSectionFields' => $validated['data']['dynamic_section_fields'],
			'notificationUsersData' => $validated['data']['notification_users_data'] ?? [],
		];
		$data = [
			'name' => $validated['data']['name'],
			'request_id' => $validated['data']['request_id'],
			'request_type_id' => $validated['data']['request_type_id'],
			'number_prefix' => $validated['data']['number_prefix'],
			'comments' => json_encode($validated['data']['description'] ?? '') ?? null,
			'attachments' => json_encode($attachments),
			'status' => $validated['data']['status'],
			'dynamic_fields' => json_encode($bindDynamicSectionFields),
			'project_id' => $validated['data']['projectId'] ?? null,
			'created_by' => $currentUser,
			'updated_by' => $currentUser,
		];
		$request = $this->correspondenceRepository->handleStoreRequest($data);
		if (
			isset($validated['data']['notification_users_data']) &&
			$validated['data']['notification_users_data'] &&
			$validated['data']['status'] != 'draft'
		) {
			$this->handleSendNotification(
				$validated['data']['notification_users_data'],
				$validated['data']['name'],
				$request->id,
			);
		}
		return $request;
	}

	public function handleUpdateRequest($request, $id)
	{
		$validated = $request->validate([
			'data.request_id' => 'required|string',
			'data.name' => 'required|string',
			'data.number_prefix' => 'required|string',
			'data.description' => 'nullable|string',
			'data.attachments' => 'nullable|array',
			'data.status' => 'required|string',
			'data.dynamic_section_fields' => 'nullable|array',
			'data.projectId' => 'required|numeric',
			'data.notification_users_data' => 'nullable|array',
		]);
		$currentUser = Auth::id();
		$findRequest = $this->correspondenceRepository->handleGetRequestById($id);
		$existingAttachments = json_decode($findRequest->attachments, true);
		$attachments = [];
		$checkWithExistingAttachments = [];
		if ($validated['data']['attachments']) {
			Log::info('has file');
			foreach ($validated['data']['attachments'] as $file) {
				if (isset($file['file'])) {
					Log::info('has a new file');
					$filename = $this->s3Service->generateUniqueFilename($file['file']);
					$path = $this->s3Service->storeAttachmentInS3(
						$file['file'],
						$filename,
						'correspondence-attachments',
					);
					$attachments[] = [
						'path' => $path,
						'filename' => $file['file']->getClientOriginalName(),
						'url' => $this->s3Service->generateS3Url($path),
						'size' => $file['file']->getSize(),
						'mime_type' => $file['file']->getMimeType(),
					];
				}
				if (isset($file['url']) && isset($file['path'])) {
					Log::info('has a existing file');
					$attachments[] = $file;
					$checkWithExistingAttachments[] = $file;
				}
			}

			foreach ($existingAttachments as $key => $attachment) {
				if (!in_array($attachment, $checkWithExistingAttachments)) {
					Log::info('deleting existing file');
					$this->s3Service->deleteAttachmentFromS3($attachment['path'], 'correspondence-attachments');
					unset($existingAttachments[$key]);
				}
			}
		} else {
			foreach ($existingAttachments as $key => $attachment) {
				isset($attachment['path']) &&
					$this->s3Service->deleteAttachmentFromS3($attachment['path'], 'correspondence-attachments');
				unset($existingAttachments[$key]);
			}
		}
		$bindDynamicSectionFields = [
			'dynamicSectionFields' => $validated['data']['dynamic_section_fields'],
			'notificationUsersData' => $validated['data']['notification_users_data'],
		];
		$data = [
			'name' => $validated['data']['name'],
			'request_id' => $validated['data']['request_id'],
			'number_prefix' => $validated['data']['number_prefix'],
			'comments' => $validated['data']['description'] ?? null,
			'attachments' => json_encode($attachments),
			'status' => $validated['data']['status'],
			'dynamic_fields' => json_encode($bindDynamicSectionFields),
			'project_id' => $validated['data']['projectId'] ?? null,
			'updated_by' => $currentUser,
		];
		$this->correspondenceRepository->handleUpdateRequest($id, $data);
		if (
			isset($validated['data']['notification_users_data']) &&
			$validated['data']['notification_users_data'] &&
			$validated['data']['status'] != 'draft'
		) {
			$this->handleSendNotification(
				$validated['data']['notification_users_data'],
				$validated['data']['name'],
				$id,
			);
		}
	}

	public function handleGetAllRequests($param)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$requests = $this->correspondenceRepository->handleGetAllRequests($start, $limit);
		$requests = RequestsResource::collection($requests);
		return $requests;
	}

	public function handleGetAllRequestsByProject($projectId, $param)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$requests = $this->correspondenceRepository->getAllRequestsByProject($projectId, 'open', $start, $limit);
		$requests = RequestsResource::collection($requests);
		return $requests;
	}

	public function handleGetRequestById($id)
	{
		$request = $this->correspondenceRepository->handleGetRequestById($id);
		$destructuredDynamicFields = json_decode($request->dynamic_fields ?? '[]');
		$dynamicFields = $destructuredDynamicFields->dynamicSectionFields;
		return [
			'id' => $request->id,
			'request_id' => $request->request_id,
			'request_name' => $request->name,
			'number_prefix' => $request->number_prefix,
			'comments' => $request->comments,
			'attachments' => json_decode($request->attachments ?? '[]'),
			'dynamic_fields' => $dynamicFields,
			'project' => $request->project->project_id . ' - ' . $request->project->project_name,
			'status' => $request->status,
			'creator' => $request->creator->name,
			'updater' => $request->updater->name,
			'created_by' => $request->created_by,
			'created_at' => \Carbon\Carbon::parse($request->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($request->updated_at)->format('M j, Y h:i A'),
		];
	}

	public function handleStoreComment($request)
	{
		$validated = $request->validate([
			'request_id' => 'required|numeric',
			'comment' => 'required|string',
			'attachments' => 'nullable|array',
			'request_name' => 'required|string',
			'created_by' => 'required|numeric',
		]);
		$currentUser = Auth::id();

		$attachments = [];
		if ($request->hasFile('attachments')) {
			foreach ($request->file('attachments') as $file) {
				$filename = $this->s3Service->generateUniqueFilename($file);
				$path = $this->s3Service->storeAttachmentInS3($file, $filename, 'correspondence-attachments');
				$attachments[] = [
					'path' => $path,
					'filename' => $file->getClientOriginalName(),
					'url' => $this->s3Service->generateS3Url($path),
					'size' => $file->getSize(),
					'mime_type' => $file->getMimeType(),
				];
			}
		}
		$data = [
			'comments' => $validated['comment'],
			'attachments' => json_encode($attachments),
			'request_id' => $validated['request_id'],
			'created_by' => $currentUser,
			'updated_by' => $currentUser,
		];
		$this->correspondenceRepository->handleStoreComment($data);
		Log::info('Stored comment notification initialized');
		$this->notificationService->handleSendNotification([
			'type' => 'comments',
			'title' => 'New comment added in ' . $validated['request_name'],
			'description' => 'new comment added in ' . $validated['request_name'] . ' by ' . Auth::user()->name,
			'url' => route('requests.view', $validated['request_id']),
			'user_id' => $validated['created_by'],
		]);
		Log::info('Stored comment notification sent');
	}

	public function handleGetComments($requestId)
	{
		$comments = $this->correspondenceRepository->getCommentsByRequestId($requestId);
		$comments = RequestCommentResource::collection($comments);
		return $comments;
	}

	public function handleUpdateComment($request, $id)
	{
		$validated = $request->validate([
			'comment' => 'required',
			'attachments' => 'nullable|array',
			'request_id' => 'required|numeric',
			'request_name' => 'required|string',
			'created_by' => 'required|numeric',
		]);
		$currentUser = Auth::id();
		$findComment = $this->correspondenceRepository->getCommentById($id);
		$existingAttachments = json_decode($findComment->attachments, true);
		$attachments = [];
		$checkWithExistingAttachments = [];
		if ($validated['attachments']) {
			Log::info('has file');
			foreach ($validated['attachments'] as $file) {
				if (isset($file['file'])) {
					Log::info('has a new file');
					$filename = $this->s3Service->generateUniqueFilename($file['file']);
					$path = $this->s3Service->storeAttachmentInS3(
						$file['file'],
						$filename,
						'correspondence-attachments',
					);
					$attachments[] = [
						'path' => $path,
						'filename' => $file['file']->getClientOriginalName(),
						'url' => $this->s3Service->generateS3Url($path),
						'size' => $file['file']->getSize(),
						'mime_type' => $file['file']->getMimeType(),
					];
				}
				if (isset($file['url']) && isset($file['path'])) {
					Log::info('has a existing file');
					$attachments[] = $file;
					$checkWithExistingAttachments[] = $file;
				}
			}

			foreach ($existingAttachments as $key => $attachment) {
				if (!in_array($attachment, $checkWithExistingAttachments)) {
					Log::info('deleting existing file');
					$this->s3Service->deleteAttachmentFromS3($attachment['path'], 'correspondence-attachments');
					unset($existingAttachments[$key]);
				}
			}
		} else {
			foreach ($existingAttachments as $key => $attachment) {
				isset($attachment['path']) &&
					$this->s3Service->deleteAttachmentFromS3($attachment['path'], 'correspondence-attachments');
				unset($existingAttachments[$key]);
			}
		}
		$data = [
			'comments' => $validated['comment'],
			'attachments' => json_encode(array_merge($attachments, $checkWithExistingAttachments)),
			'updated_by' => $currentUser,
		];
		$this->correspondenceRepository->handleUpdateComment($data, $id);
		Log::info('Updated comment notification initialized');

		$this->notificationService->handleSendNotification([
			'type' => 'comments',
			'title' => 'New comment updated in ' . $validated['request_name'],
			'description' => 'new comment updated in ' . $validated['request_name'] . ' by ' . Auth::user()->name,
			'url' => route('requests.view', $validated['request_id']),
			'user_id' => $validated['created_by'],
		]);
		Log::info('Updated comment notification sent');
		return;
	}

	public function handleDeleteComment($id)
	{
		$findComment = $this->correspondenceRepository->getCommentById($id);
		$attachments = json_decode($findComment->attachments, true);
		foreach ($attachments as $attachment) {
			isset($attachment['path']) &&
				$this->s3Service->deleteAttachmentFromS3($attachment['path'], 'correspondence-attachments');
		}

		$this->correspondenceRepository->handleDeleteComment($id);
		Log::info('Deleted notification initialized');
		$this->notificationService->handleSendNotification([
			'type' => 'comments',
			'title' => 'New comment deleted in ' . $findComment->request->name,
			'description' => 'new comment deleted in ' . $findComment->request->name . ' by ' . Auth::user()->name,
			'url' => route('requests.view', $findComment->request_id),
			'user_id' => $findComment->request->created_by,
		]);
		Log::info('notification sent');
	}

	public function handleUpdateStatus($request, $id)
	{
		$validated = $request->validate([
			'status' => 'required|string',
		]);
		$data = [
			'status' => $validated['status'],
			'updated_by' => Auth::id(),
		];
		$this->correspondenceRepository->handleUpdateStatus($id, $data);
		$findComment = $this->correspondenceRepository->getRequest($id);
		Log::info('status update notification initialized');
		$this->notificationService->handleSendNotification([
			'type' => 'comments',
			'title' => 'Request status ' . $findComment['status'] . ' in ' . $findComment['name'],
			'description' =>
			'request status ' .
				$findComment['status'] .
				' in ' .
				$findComment['name'] .
				' by ' .
				Auth::user()->name,
			'url' => route('requests.view', $findComment['id']),
			'user_id' => $findComment['created_by'],
		]);
		Log::info('notification sent');
	}

	public function handleGetAllRequestType()
	{
		return $this->correspondenceRepository->handleGetAllRequestType();
	}

	public function handleStoreRequestType($request)
	{
		$validated = $request->validate([
			'name' => 'required|string|max:255',
			'slug' => 'required|string|max:255|unique:request_types,slug',
		], [
			'name.required' => 'Please enter a name',
			'slug.unique' => 'This type already exists',
		]);
		return $this->correspondenceRepository->storeRequestType($validated);
	}
}
