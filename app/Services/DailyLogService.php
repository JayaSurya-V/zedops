<?php

namespace App\Services;

use App\Helpers\ActivityLogger;
use App\Repository\DailyLogRepository;
use App\Services\S3Service;
use App\Services\NotificationService;
use App\Repository\EmployeeRepository;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class DailyLogService
{
	protected $dailyLogRepository;
	protected $s3Service;
	protected $notificationService;
	protected $employeeRepository;
	public function __construct(
		DailyLogRepository $dailyLogRepository,
		S3Service $s3Service,
		NotificationService $notificationService,
		EmployeeRepository $employeeRepository,
	) {
		$this->dailyLogRepository = $dailyLogRepository;
		$this->s3Service = $s3Service;
		$this->notificationService = $notificationService;
		$this->employeeRepository = $employeeRepository;
	}
	public function handleUpdate($request, $id, $logId)
	{
		$validatedData = $request->validate([
			'type' => 'required',
			'value' => 'required',
		]);
		return $this->dailyLogRepository->createOrUpdateDailyLog($logId, $validatedData);
	}

	protected function sendNotification($userId, $projectId = null, $dailyLogId = null, $type, $projectInfo)
	{
		$redirectUrl = $projectId ? route('daily-log-details', ['id' => $projectId, 'logId' => $dailyLogId]) : null;
		$message = $projectInfo ? $projectInfo : '';
		$notificationData = [
			'type' => $type,
			'user_id' => $userId,
			'url' => $redirectUrl,
			'message' => $message,
		];
		return $this->notificationService->handleCreateNotificationForMultipleUser($notificationData);
	}

	private function logActivity($logId, $logLabel, $data)
	{
		$before = $this->dailyLogRepository->getDailyLogById($logId);
		$before = isset($before) ? $before->with('project')->first() : null;
		ActivityLogger::log(
			module: 'daily_log',
			action: 'updated',
			recordId: $logId,
			description: "Daily Log {$logLabel} has updated for {$before->project->project_name}",
			changes: [
				'project_id' => $before->project_id,
				'before' => null,
				'after'  => $data,
			]
		);
	}

	public function handleUpdateDailyLogCondition($request, $logId)
	{
		$data = $request->all();
		$user = Auth::user();
		$logLabel = 'General Details';
		if (isset($data['weatherDetails'])) {
			$this->dailyLogRepository->updatedDailyLogConditions($data['weatherDetails'], $logId);
		}
		if (isset($data['jobSiteCondition'])) {
			$logLabel = 'People on Site';
			$this->dailyLogRepository->updatedDailyLogConditions($data['jobSiteCondition'], $logId);
			$userIds = json_decode($data['jobSiteCondition']['users_id']);
			if (count($userIds) > 0) {

				$users = $this->employeeRepository->findEmployeeWithId($userIds);
				$userIds = array_column([...$users], 'user_id');
				$this->sendNotification(
					$userIds,
					$data['project_id'],
					$logId,
					'people_on_site',
					$data['project_name'] . ' on created at ' . $data['daily_log_created_at'] . ' by ' . $user->name,
				);
			}
		}
		if (isset($data['delayDetails'])) {
			$this->dailyLogRepository->updatedDailyLogConditions($data['delayDetails'], $logId);
		}
		if (isset($data['logDetails'])) {
			$this->dailyLogRepository->updatedDailyLog($data['logDetails'], $logId);
		}
		if (isset($data['notesDetails'])) {
			$this->dailyLogRepository->updatedDailyLogConditions($data['notesDetails'], $logId);
		}
		$this->logActivity($logId, $logLabel, $data);
		return $data;
	}

	public function handleUploadDailyLogAttachments($request, $logId, $projectId)
	{
		$validatedData = $request->validate([
			'attachments.*' => 'file|mimes:jpg,jpeg,png,pdf|max:2048',
			'folder_type' => 'required|string',
		]);
		if ($request->hasFile('attachments')) {
			$attachmentUrls = [];
			foreach ($request->file('attachments') as $attachment) {
				$originalFilename = $attachment->getClientOriginalName();
				$filename = $this->s3Service->generateUniqueFilename($attachment);
				$path = $this->s3Service->storeAttachmentInS3($attachment, $filename, 'daily-logs-attachments');
				$url = $this->s3Service->generateS3Url($path);

				$attachmentUrls[] = [
					'url' => $url,
					'mime' => $attachment->getMimeType(),
					'size' => $attachment->getSize(),
					'file_name' => $originalFilename,
				];
			}
			$validatedData['attachments'] = $attachmentUrls;
		}
		$user_id = Auth::user()->id;
		$folder_type = $request->input('folder_type');
		$afterUpload = $this->dailyLogRepository->uploadDailyLogAttachments(
			$logId,
			$validatedData,
			$projectId,
			$user_id,
			$folder_type,
		);
		return $afterUpload;
	}

	public function handleGetDailyLogAttachments($logId, $projectId, $folder_type)
	{
		return $this->dailyLogRepository->getDailyLogAttachments($logId, $projectId, $folder_type);
	}

	public function handleRenameDailyLogAttachment($request, $projectId, $logId)
	{
		$validatedData = $request->validate([
			'id' => 'required|integer|exists:daily_log_attachments,id',
			'name' => 'required|string',
			'url' => 'required|string',
		]);
		return $this->dailyLogRepository->renameDailyLogAttachment($validatedData, $logId, $projectId);
	}

	public function handleDeleteDailyLogAttachment($request, $projectId, $logId)
	{
		$validatedData = $request->validate([
			'ids' => 'required|string',
		]);
		$validatedData['ids'] = array_map('intval', explode(',', $validatedData['ids']));
		return $this->dailyLogRepository->deleteDailyLogAttachments($validatedData, $logId, $projectId);
	}
}
