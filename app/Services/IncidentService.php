<?php

namespace App\Services;

use App\Helpers\ActivityLogger;
use App\Http\Resources\IncidentResource;
use App\Repository\IncidentRepository;
use App\Repository\UserRepository;
use App\Repository\DailyLogRepository;
use App\Services\NotificationService;
use App\Services\S3Service;
use Illuminate\Support\Facades\Auth;

class IncidentService
{
	public $incidentRepository;
	public $userRepository;
	protected $s3Service;
	public $dailyLogRepository;
	public $notificationService;
	public function __construct(
		IncidentRepository $incidentRepository,
		UserRepository $userRepository,
		S3Service $s3Service,
		NotificationService $notificationService,
		DailyLogRepository $dailyLogRepository,
	) {
		$this->incidentRepository = $incidentRepository;
		$this->userRepository = $userRepository;
		$this->s3Service = $s3Service;
		$this->dailyLogRepository = $dailyLogRepository;
		$this->notificationService = $notificationService;
	}

	public function handleGetAllIncidents($request)
	{
		[$start, $end] = explode('-', $request['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$data = $this->incidentRepository->getIncidents($start, $limit,$request['project_id'] ?? null);
		return IncidentResource::collection($data);
	}

	public function handleCreateIncident($request)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|numeric',
			'incident_name' => 'required|string',
			'status' => 'required|in:Yes,No',
			'recordable' => 'required|string',
			'incident_date' => 'required|string',
			'incident_time' => 'required|string',
			'incident_location' => 'required|string',
			'illness_injury_type' => 'required|string',
			'injuredEmployee' => 'nullable|array',
			'date_of_hire' => 'required|string',
			'injury_description' => 'nullable|string',
			'activity_prior' => 'nullable|string',
			'incident_recount' => 'nullable|string',
			'body_effect' => 'nullable|string',
			'harm_source' => 'nullable|string',
			'treated_in_er' => 'required|string',
			'hospitalized' => 'required|string',
			'incident_outcome' => 'required|string',
			'days_away_from_work' => 'required|numeric',
			'job_transfer_days' => 'required|numeric',
			'date_of_death' => 'nullable|string',
			'employee_ids' => 'required|string',
			'attachments.*' => 'file|mimes:jpg,jpeg,png,pdf|max:2048',
			'signature' => 'nullable|string',
		], [
			'project_id.required' => 'Project is required',
			'incident_name.required' => 'Incident name is required',
			'status.required' => 'Status is required',
			'status.in' => 'Status must be Yes or No',
			'recordable.required' => 'Recordable field is required',
			'recordable.in' => 'Recordable field must be Yes or No',
			'incident_date.required' => 'Incident date is required',
			'incident_time.required' => 'Incident time is required',
			'incident_location.required' => 'Incident location is required',
			'illness_injury_type.required' => 'Illness/Injury type is required',
			'date_of_hire.required' => 'Date of hire is required',
			'treated_in_er.required' => 'Treated in ER is required',
			'hospitalized.required' => 'Hospitalized is required',
			'incident_outcome.required' => 'Incident outcome is required',
			'days_away_from_work.required' => 'Days away from work is required',
			'job_transfer_days.required' => 'Job transfer days is required',
			'employee_ids.required' => 'Employee IDs is required',
			'attachments.*.max' => 'Attachment must not be greater than 2MB.',
		]);

		if ($request->hasFile('attachments')) {
			$attachmentUrls = [];
			foreach ($request->file('attachments') as $attachment) {
				$filename = $this->s3Service->generateUniqueFilename($attachment);
				$path = $this->s3Service->storeAttachmentInS3($attachment, $filename, 'incident-attachments');
				$attachmentUrls[] = [
					'path' => $path,
					'filename' => $attachment->getClientOriginalName(),
					'url' => $this->s3Service->generateS3Url($path),
					'size' => $attachment->getSize(),
					'mime_type' => $attachment->getMimeType(),
				];
			}
			$validatedData['attachments'] = json_encode($attachmentUrls);
		}

		// $validatedData['employee_ids'] = json_encode($validatedData['employee_ids']);

		$createdIncident = $this->incidentRepository->createIncident($validatedData);
		$validatedData['employee_ids'] = json_decode($validatedData['employee_ids']);
		$redirectUrl = $createdIncident->id ? route('edit-view-incident', $createdIncident->id) : null;
		$this->sendNotification(
			$validatedData['employee_ids'],
			$redirectUrl,
			'incident_assigned',
			$validatedData['incident_name'],
		);
		ActivityLogger::log(
			module: 'incidents',
			action: 'created',
			recordId: $createdIncident->id,
			description: "Created Incident {$createdIncident->incident_name} for {$createdIncident->project->project_name} project on created incident at " . \Carbon\Carbon::parse($createdIncident->created_at)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $createdIncident,
			]
		);

		return;
	}
	protected function sendNotification($userId, $redirectUrl, $type, $incidentName)
	{
		$notificationData = [
			'title' => 'Assigned to ' . $incidentName . ' in Incident',
			'description' => 'You have been assigned to an ' . $incidentName . ' in incident' . ' by ' . Auth::user()->name,
			'type' => $type,
			'user_id' => $userId,
			'url' => $redirectUrl,
		];
		return $this->notificationService->handleCreateNotificationForMultipleUserCustom($notificationData);
	}

	public function handleUpdateIncident($request, $id)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|numeric',
			'incident_name' => 'nullable|string',
			'status' => 'nullable|in:Yes,No',
			'recordable' => 'nullable|string',
			'incident_date' => 'nullable|string',
			'incident_time' => 'nullable|string',
			'incident_location' => 'nullable|string',
			'illness_injury_type' => 'nullable|string',
			'injuredEmployee' => 'nullable|array',
			'date_of_hire' => 'nullable|string',
			'injury_description' => 'nullable|string',
			'activity_prior' => 'nullable|string',
			'incident_recount' => 'nullable|string',
			'body_effect' => 'nullable|string',
			'harm_source' => 'nullable|string',
			'treated_in_er' => 'nullable|string',
			'hospitalized' => 'nullable|string',
			'incident_outcome' => 'nullable|string',
			'days_away_from_work' => 'nullable|numeric',
			'job_transfer_days' => 'nullable|numeric',
			'date_of_death' => 'nullable|string',
			'employee_ids' => 'nullable|string',
			'attachments.*' => 'file|mimes:jpg,jpeg,png,pdf|max:2048',
			'existingAttachments' => 'nullable|json',
			'signature' => 'nullable|string',
		], [
			'attachments.*.max' => 'Attachment must not be greater than 2MB.',
		]);

		// Get the existing incident to access current attachments
		$incident = $this->incidentRepository->getIncidentById($id);
		$existingEmployeeIds = json_decode($incident->employee_ids);
		$updatedEmployeeIds = json_decode($validatedData['employee_ids']);

		$newEmployees = array_diff($updatedEmployeeIds, $existingEmployeeIds);
		$removedEmployees = array_diff($existingEmployeeIds, $updatedEmployeeIds);

		// Set default values for required fields if they're missing
		// $validatedData['treated_in_er'] = $validatedData['treated_in_er'] ?? 'No';
		// $validatedData['hospitalized'] = $validatedData['hospitalized'] ?? 'No';
		$validatedData['recordable'] = filter_var($validatedData['recordable'], FILTER_VALIDATE_BOOLEAN);

		// Get all current attachments from the database
		$currentAttachments = [];
		if ($incident->attachments) {
			try {
				$currentAttachments = json_decode($incident->attachments, true);
				if (!is_array($currentAttachments)) {
					$currentAttachments = [$incident->attachments];
				}
			} catch (\Exception $e) {
				// If it's not valid JSON, treat it as a single attachment string
				$currentAttachments = [$incident->attachments];
			}
		}

		// Process attachments
		$attachmentUrls = [];

		// Add existing attachments that weren't removed
		$existingAttachments = [];
		if ($request->has('existingAttachments')) {
			$existingAttachments = json_decode($request->existingAttachments, true);
			$attachmentUrls = $existingAttachments;
		}

		// Find and delete removed attachments from S3
		$removedAttachments = array_udiff($currentAttachments, $existingAttachments, function ($a, $b) {
			if (isset($a['url']) && isset($b['url'])) {
				return $a['url'] <=> $b['url'];
			}
		});
		foreach ($removedAttachments as $removedAttachment) {
			$this->s3Service->deleteAttachmentFromS3($removedAttachment['url'], 'incident-attachments');
		}

		// Add new attachments
		if ($request->hasFile('attachments')) {
			foreach ($request->file('attachments') as $attachment) {
				$filename = $this->s3Service->generateUniqueFilename($attachment);
				$path = $this->s3Service->storeAttachmentInS3($attachment, $filename, 'incident-attachments');
				$attachmentUrls[] = [
					'path' => $path,
					'filename' => $attachment->getClientOriginalName(),
					'url' => $this->s3Service->generateS3Url($path),
					'size' => $attachment->getSize(),
					'mime_type' => $attachment->getMimeType(),
				];
			}
		}

		// Update the attachments in the validated data
		$validatedData['attachments'] = json_encode($attachmentUrls);
		$this->incidentRepository->updateIncident($id, $validatedData);
		if (isset($newEmployees) && count($newEmployees) > 0) {
			$redirectUrl = $id ? route('edit-view-incident', $id) : null;
			$this->sendNotification(
				$newEmployees,
				$redirectUrl,
				'incident_assigned',
				$validatedData['incident_name'],
			);
		}
		ActivityLogger::log(
			module: 'incidents',
			action: 'updated',
			recordId: $id,
			description: "Updated Incident {$incident->incident_name} for {$incident->project->project_name} project on created incident at " . \Carbon\Carbon::parse($incident->created_at)->format('M j, Y'),
			changes: [
				'before' => $incident,
				'after'  => $validatedData,
			]
		);
		return;
	}


	public function handleGetIncidentByDailyLogId($dailyLogId)
	{
		$dailyLog = $this->dailyLogRepository->getDailyLogById($dailyLogId);
		return $this->incidentRepository->getIncidentByDailyLogDate($dailyLog->arrival_date, $dailyLog->project_id);
	}

	public function handleGetIncidentById($id)
	{
		$incident = $this->incidentRepository->getIncidentById($id);
		$employee_ids = json_decode($incident->employee_ids, true);
		$incident->attachments = json_decode($incident->attachments, true);
		$incident->peoples = $this->userRepository->findUserWithId($employee_ids);
		return $incident;
	}

	public function handleDeleteIncident($id)
	{
		$incident = $this->incidentRepository->getIncidentById($id);
		ActivityLogger::log(
			module: 'incidents',
			action: 'deleted',
			recordId: $id,
			description: "Deleted Incident {$incident->incident_name} for {$incident->project->project_name} project on created incident at " . \Carbon\Carbon::parse($incident->created_at)->format('M j, Y'),
			changes: [
				'before' => $incident,
				'after'  => null,
			]
		);
		return $this->incidentRepository->deleteIncident($id);
	}
}
