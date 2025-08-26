<?php

namespace App\Services;

use App\Helpers\ActivityLogger;
use App\Repository\WorkLogRepository;
use App\Repository\UserRepository;
use App\Repository\DailyLogRepository;
use App\Repository\EmployeeRepository;
use App\Services\S3Service;
use App\Services\NotificationService;
use App\Repository\ProjectRepository;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class WorkLogService
{
	protected $workLogRepository;
	protected $userRepository;
	protected $dailyLogRepository;
	protected $s3Service;
	protected $employeeRepository;
	protected $notificationService;
	protected $projectRepository;
	public function __construct(
		WorkLogRepository $workLogRepository,
		UserRepository $userRepository,
		DailyLogRepository $dailyLogRepository,
		S3Service $s3Service,
		EmployeeRepository $employeeRepository,
		NotificationService $notificationService,
		ProjectRepository $projectRepository,
	) {
		$this->workLogRepository = $workLogRepository;
		$this->userRepository = $userRepository;
		$this->employeeRepository = $employeeRepository;
		$this->dailyLogRepository = $dailyLogRepository;
		$this->s3Service = $s3Service;
		$this->notificationService = $notificationService;
		$this->projectRepository = $projectRepository;
	}

	public function handleGetAllWorkLogs($request)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|exists:projects,id',
			'daily_log_id' => 'required|exists:daily_logs,id',
		]);
		$workLogs = $this->workLogRepository->getWorkLogs($validatedData['project_id'], $validatedData['daily_log_id']);

		foreach ($workLogs as $workLog) {
			if (!empty($workLog->team)) {
				$teamIds = json_decode($workLog->team, true);
				$teamMembers = isset($teamIds) ? $this->employeeRepository->findEmployeeWithId($teamIds) : [];
				$workLog->teamMembers = $teamMembers;
			} else {
				$workLog->teamMembers = [];
			}
		}

		return $workLogs;
	}

	protected function sendNotification($userId, $dailyLogId = null, $type, $activityName, $projectInfo)
	{
		$redirectUrl = $projectInfo->project_id ? route('daily-log-details', ['id' => $projectInfo->project_id, 'logId' => $dailyLogId]) : null;
		$notificationData = [
			'title' => 'Assigned to ' . $activityName . ' in Work Log',
			'description' => 'You have been assigned to an ' . $activityName . ' in work log on ' . $projectInfo->project_name . ' project by ' . Auth::user()->name,
			'type' => $type,
			'user_id' => $userId,
			'url' => $redirectUrl,
		];
		return $this->notificationService->handleCreateNotificationForMultipleUserCustom($notificationData);
	}

	public function handleStoreWorkLog($request)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|exists:projects,id',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'unit_id' => 'required|exists:units,id',
			'activity_name' => 'required|string',
			'quantity' => 'required|numeric',
			'team' => 'nullable|array',
			'work_type' => 'nullable|string',
			'attachments.*' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg,pdf,doc,docx,xls,xlsx,csv|max:2048',
		], [
			'attachments.*.max' => 'The attachments may not be greater than 2MB.',
		]);
		$userIds = $validatedData['team'];
		if ($request->hasFile('attachments')) {
			$attachmentUrls = [];
			foreach ($request->file('attachments') as $attachment) {
				$originalFilename = $attachment->getClientOriginalName();
				$filename = $this->s3Service->generateUniqueFilename($attachment);
				$path = $this->s3Service->storeAttachmentInS3($attachment, $filename, 'worklog-attachments');
				$url = $this->s3Service->generateS3Url($path);
				$attachmentUrls[] = [
					'url' => $url,
					'file_name' => $originalFilename,
					'size' => $attachment->getSize(),
					'mime' => $attachment->getMimeType(),
					'file_exist' => true,
				];
			}
			$validatedData['attachments'] = $attachmentUrls;
			$user_id = Auth::id();
			$uploadedAttachments = $this->dailyLogRepository->uploadDailyLogAttachments(
				$validatedData['daily_log_id'],
				$validatedData,
				$validatedData['project_id'],
				$user_id,
				'WORK_LOGS',
			);
			$validatedData['attachments'] = json_encode($uploadedAttachments);
		}
		$validatedData['team'] = json_encode(value: $validatedData['team']);
		$projectInfo = $this->projectRepository->getProjectById($validatedData['project_id']);
		if ($projectInfo) {
			$this->sendNotification(
				$userIds,
				$validatedData['daily_log_id'],
				'work_log_assigned',
				$validatedData['activity_name'],
				$projectInfo,
			);
		}
		$currentUserId = Auth::id();
		$validatedData['created_by'] = $currentUserId;
		$validatedData['updated_by'] = $currentUserId;
		$workLog = $this->workLogRepository->storeWorkLog($validatedData);
		ActivityLogger::log(
			module: 'work_log',
			action: 'created',
			recordId: $workLog->id,
			description: "Work Log {$validatedData['activity_name']} has created for {$projectInfo->project_name}",
			changes: [
				'before' => null,
				'after'  => $validatedData,
			]
		);
		return $workLog;
	}

	public function handleDeleteWorkLog($id)
	{
		$workLog = $this->workLogRepository->getWorkLogById($id);

		if ($workLog->attachments) {
			$attachments = json_decode($workLog->attachments);

			$filePaths = array_map(function ($attachment) {
				return $attachment->file_path;
			}, $attachments);
			$ids = array_map(function ($attachment) {
				return $attachment->id;
			}, $attachments);
			$this->s3Service->deleteAttachmentsBatchFromS3($filePaths, 'worklog-attachments');
			$this->dailyLogRepository->deleteDailyLogAttachments(
				['ids' => $ids],
				$workLog->daily_log_id,
				$workLog->project_id,
			);
		}
		$this->workLogRepository->deleteWorkLog($id);
		ActivityLogger::log(
			module: 'work_log',
			action: 'deleted',
			recordId: $workLog->id,
			description: "Work Log {$workLog->activity_name} has deleted for {$workLog->project->project_name}",
			changes: [
				'before' => $workLog,
				'after'  => null,
			]
		);
	}
}
