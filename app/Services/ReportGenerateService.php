<?php

namespace App\Services;

use App\Http\Resources\IncidentAttachmentResource;
use App\Http\Resources\SurveyAttachmentsResource;
use App\Http\Resources\WorkLogAttachmentsResource;
use App\Http\Resources\IssuesAndConcernsAttachmentsResource;
use App\Repository\ProjectRepository;
use App\Repository\DailyLogRepository;
use App\Repository\UserRepository;
use App\Repository\TimeCardRepository;
use App\Repository\InspectionRepository;
use App\Repository\IncidentRepository;
use App\Repository\EmployeeRepository;
use App\Services\S3Service;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class ReportGenerateService
{
	protected $projectRepository;
	protected $dailyLogRepository;
	protected $userRepository;
	protected $timeCardRepository;
	protected $inspectionRepository;
	protected $incidentRepository;
	protected $employeeRepository;
	protected $s3Service;
	public function __construct(
		ProjectRepository $projectRepository,
		DailyLogRepository $dailyLogRepository,
		UserRepository $userRepository,
		TimeCardRepository $timeCardRepository,
		InspectionRepository $inspectionRepository,
		IncidentRepository $incidentRepository,
		EmployeeRepository $employeeRepository,
		S3Service $s3Service,
	) {
		$this->projectRepository = $projectRepository;
		$this->dailyLogRepository = $dailyLogRepository;
		$this->userRepository = $userRepository;
		$this->timeCardRepository = $timeCardRepository;
		$this->inspectionRepository = $inspectionRepository;
		$this->incidentRepository = $incidentRepository;
		$this->employeeRepository = $employeeRepository;
		$this->s3Service = $s3Service;
	}

	public function generate($request)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|exists:projects,id',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'category' => 'required|array',
		]);
		$dailyLogId = $validatedData['daily_log_id'];
		$projectId = $validatedData['project_id'];
		$template = [];
		$dailyLogDetails = $this->dailyLogRepository->getWeeklyLogDetails($dailyLogId, $projectId);
		$workLogsAttachments = WorkLogAttachmentsResource::collection($dailyLogDetails['workLogs']);
		$users = json_decode($dailyLogDetails->dailyLogCondition->users_id ?? '[]', true);
		if (count($users) > 0) {
			$peopleOnsite = $this->userRepository->findUserWithId($users);
		}
		foreach ($dailyLogDetails['workLogs'] as $workLog) {
			$teamJson = $workLog->team ?? '[]';
			$decodedTeam = json_decode($teamJson, true);
			$employeeIds = is_array($decodedTeam) ? array_map('intval', $decodedTeam) : [];
			if (count($employeeIds) > 0) {
				$workLog->team_list = $this->employeeRepository->findEmployeeWithId($employeeIds) ?? [];
			}
		}
		$timeCards = $this->timeCardRepository->findTimeCardByLogId($projectId, $dailyLogDetails->arrival_date);
		$inspections = $this->inspectionRepository->getInspectionByDailyLogDate($dailyLogDetails->arrival_date, $dailyLogDetails->project_id);
		// foreach ($inspections as $inspection) {
		// 	$employeeIds = json_decode($inspection->assigned_to ?? '[]', true);
		// 	if (count($employeeIds) > 0) {
		// 		$inspection->assigned_to_list = $this->userRepository->findUserWithId($employeeIds) ?? [];
		// 	}
		// }
		$incidents = $this->incidentRepository->getIncidentByDailyLogDate($dailyLogDetails->arrival_date, $dailyLogDetails->project_id);
		$incidentAttachments = IncidentAttachmentResource::collection($incidents);
		foreach ($incidents as $incident) {
			$employeeIds = json_decode($incident->employee_ids ?? '[]', true);
			if (count($employeeIds) > 0) {
				$incident->employee_list = $this->userRepository->findUserWithId($employeeIds) ?? [];
			}
		}

		foreach ($dailyLogDetails->usedEquipments as $value) {
			$operatorIds = json_decode($value->operator_ids ?? '[]', true);
			if (count($operatorIds) > 0) {
				$value->operator_list = $this->userRepository->findUserWithId($operatorIds) ?? [];
			}
		}

		foreach ($dailyLogDetails->issuesAndConcerns as $value) {
			$issuesAndConcernsTeam = json_decode($value->team ?? '[]', true);
			if (count($issuesAndConcernsTeam) > 0) {
				$value->assigned_to_list = $this->userRepository->findUserWithId($issuesAndConcernsTeam) ?? [];
			}
		}
		$template['projectDetails'] = [
			'projectName' => $dailyLogDetails['project']['project_name'] ?? 'N/A',
			'type' => $dailyLogDetails['project']['type'] ?? 'N/A',
			'customerName' => $dailyLogDetails['project']['customer']['name'] ?? 'N/A',
			// 'address' =>
			// 	$dailyLogDetails['project']['projectLocation']['streetAddress1'] .
			// 		', ' .
			// 		$dailyLogDetails['project']['projectLocation']['streetAddress2'] .
			// 		', ' .
			// 		$dailyLogDetails['project']['projectLocation']['city'] .
			// 		', ' .
			// 		$dailyLogDetails['project']['projectLocation']['state'] .
			// 		', ' .
			// 		$dailyLogDetails['project']['projectLocation']['postal_code'] ??
			// 	'N/A',
			'createdDate' => \Carbon\Carbon::parse($dailyLogDetails['arrival_date'])->format('d M Y'),
			'createdTime' => \Carbon\Carbon::parse($dailyLogDetails['created_at'])->format('h:i A'),
			'createdBy' => $dailyLogDetails['user']['name'] ?? 'N/A',
		];
		if (in_array('general-details', $validatedData['category'])) {
			$template['reportDetails'] = [
				'reportNo' => str_pad($dailyLogDetails['id'], 3, '0', STR_PAD_LEFT),
			];
			$template['generalDetails'] = [
				'arrivalLog' => [
					'arrivalDate' => \Carbon\Carbon::parse($dailyLogDetails['arrival_date'])->format('d F'),
					'arrivalTime' => $dailyLogDetails['arrival_time'] ?? 'N/A',
					'taskPerformed' => $dailyLogDetails['task_performed'] ?? 'N/A',
					'departure' => $dailyLogDetails['departure_time'] ?? 'N/A',
				],
				'weather' => [
					'temperature' => $dailyLogDetails['dailyLogCondition']['temperature'] ?? 'N/A',
					'condition' => $dailyLogDetails['dailyLogCondition']['conditions'] ?? 'N/A',
					'notes' => $dailyLogDetails['dailyLogCondition']['weather_notes'] ?? 'N/A',
				],
				'jobSite' => [
					'siteName' => $dailyLogDetails['project']['projectLocation']['city'] ?? 'N/A',
					'siteCondition' => $dailyLogDetails['dailyLogCondition']['site_condition'] ?? 'N/A',
					'notes' => $dailyLogDetails['dailyLogCondition']['site_condition_notes'] ?? 'N/A',
				],
				'delays' => [
					'weatherDelay' => $dailyLogDetails['dailyLogCondition']['weather_delay_notes'] ?? 'None',
					'scheduleDelay' => $dailyLogDetails['dailyLogCondition']['schedule_delay_notes'] ?? 'None',
				],
			];
		}
		if (in_array('work-logs', $validatedData['category'])) {
			$template['workLogDetails'] = collect($dailyLogDetails['workLogs'])
				->map(function ($log) {
					return [
						'activity' => $log['activity_name'],
						'qty' => $log['quantity'],
						'unit' => $log['unit_id'] ?? 'N/A',
						'team' => $log->team_list,
						'workType' => ucfirst(str_replace('-', ' ', $log['work_type'])),
						'creator' => $log['creator']['name'] ?? 'N/A',
						'createdAt' => $log['created_at']->format('d F Y, h:i A') ?? 'N/A',
					];
				})
				->toArray();

			$template['workLogAttachments'] = $workLogsAttachments->all();
		}
		if (in_array('people', $validatedData['category'])) {
			$template['peopleOnSite'] = isset($peopleOnsite) ? $peopleOnsite : [];
			$template['employeeTimeCards'] = $timeCards;
			$template['peopleNotes'] = [
				'employeeNote' => $dailyLogDetails['dailyLogCondition']['employee_work_notes'] ?? 'N/A',
				'visitorNote' => $dailyLogDetails['dailyLogCondition']['visitor_notes'] ?? 'N/A',
				'otherNote' => $dailyLogDetails['dailyLogCondition']['other_notes'] ?? 'N/A',
			];
		}
		if (in_array('materials', $validatedData['category'])) {
			$template['materialDelivered'] = collect($dailyLogDetails['deliveredMaterials'])
				->map(function ($material) {
					return [
						'delivered_by' => $material['delivered_by'],
						'time' => $material['time'],
						'notes' => $material['notes'],
						'delivered_material_item' => collect($material['deliveredMaterialItem'])
							->map(function ($item) {
								return [
									'quantity' => $item['quantity'],
									'material_name' => $item['material']['name'],
									'unit_name' => $item['unit']['name'],
									'unit_abbreviation' => $item['unit']['abbreviation'],
								];
							})
							->toArray(),
					];
				})
				->toArray();
			$template['materialUsed'] = collect($dailyLogDetails['usedMaterials'])
				->map(function ($material) {
					return [
						'quantity' => $material['quantity_used'],
						'notes' => $material['notes'],
						'material_name' => $material['material']['name'],
						'unit_name' => $material['unit']['name'],
						'unit_abbreviation' => $material['unit']['abbreviation'],
					];
				})
				->toArray();
		}
		if (in_array('equipments', $validatedData['category'])) {
			$template['equipmentDelivered'] = collect($dailyLogDetails['deliveredEquipments'])
				->map(function ($eq) {
					return [
						'equipment' => $eq['Equipments']['name'],
						'deliveredBy' => $eq['delivered_by'] ?? 'N/A',
						'time' => $eq['time'] ?? 'N/A',
						'returnStatus' => $eq['return_status'] ?? 'N/A',
						'ownedOrRental' => $eq['ownership_status'] ?? 'N/A',
						'notes' => $eq['notes'] ?? 'N/A',
					];
				})
				->toArray();
			$template['equipmentUsed'] = collect($dailyLogDetails['usedEquipments'])
				->map(function ($eq) {
					return [
						'equipment' => $eq['equipment_id'],
						'hours' => $eq['hours'] . ' Hours',
						'operator' => $eq['operator_list'] ?? 'N/A',
						'costCode' => $eq['cost_code'],
						'description' => $eq['description'] ?? 'N/A',
					];
				})
				->toArray();
			$template['equipmentNotes'] = $dailyLogDetails['equipmentNotes'][0]['notes'] ?? 'N/A';
		}
		if (in_array('inspection-observations', $validatedData['category'])) {

			$template['inspections'] = collect($inspections)
				->map(function ($eq) {
					return [
						'inspectionName' => $eq['name'] ?? 'N/A',
						'description' => $eq['description'] ?? 'N/A',
						'inspectionType' => $eq['inspection_type'] ?? 'N/A',
						'created_at' => $eq['created_at']->format('d F Y, h:i A'),
					];
				})
				->toArray();
		}
		if (in_array('incidents', $validatedData['category'])) {
			$template['incidents'] = collect($incidents)
				->map(function ($eq) {
					return [
						'incidentName' => $eq['incident_name'] ?? 'N/A',
						'status' => $eq['status'] ?? 'N/A',

						'illnessInjuryType' => $eq['illness_injury_type'] ?? 'N/A',
						'incidentLocation' => $eq['incident_location'] ?? 'N/A',
						'injuryDescription' => $eq['injury_description'] ?? 'N/A',
						'employeeList' => $eq['employee_list'],
						'createdBy' => $eq['creator']['name'] ?? 'N/A',
						'createdAt' => $eq['created_at']->format('d F Y, h:i A') ?? 'N/A',
					];
				})
				->toArray();
			$template['incidentAttachments'] = json_encode($incidentAttachments->all());
		}
		if (in_array('issues-concerns', $validatedData['category'])) {
			$template['issuesAndConcerns'] = collect($dailyLogDetails['issuesAndConcerns'])
				->map(function ($issue) {
					return [
						'category' => $issue['category'],
						'issueType' => $issue['type'],
						'assignedTo' => $issue['assigned_to_list'] ?? 'N/A',
						'description' => $issue['description'],
						'createdAt' => $issue['created_at']->format('d F Y, h:i A') ?? 'N/A',
					];
				})
				->toArray();
			$attachmentsIssues = collect($dailyLogDetails['issuesAndConcerns'])
				->map(function ($issue) {
					$attachments = json_decode($issue['attachments'] ?? '[]', true);
					return [
						'id' => $issue['id'],
						'description' => $issue['description'],
						'attachments' => $this->s3Service->getTemporaryBatchUrl($attachments, 'issues-attachments'),
					];
				})
				->toArray();
			$template['issuesAndConcernsAttachments'] = $attachmentsIssues;
		}
		if (in_array('survey', $validatedData['category'])) {
			$template['survey'] = isset($dailyLogDetails['surveys']['questions'])
				? $dailyLogDetails['surveys']['questions']
				: [];

			$template['surveyAttachments'] = isset($dailyLogDetails['surveys']['questions'])
				? json_encode(SurveyAttachmentsResource::collection($dailyLogDetails['surveys']['questions'])->all())
				: [];
		}
		return $template;
	}


	public function generateInspectionReport($id)
	{
		$inspection = $this->inspectionRepository->findInspection($id);
		if (!$inspection) {
			throw new \Exception('Inspection not found');
		}
		$attachments = json_decode($inspection->dynamic_data, true);

		$attachments = collect($attachments)->map(function ($attachment) {
			if (isset($attachment['attachment'])) {
				return [
					"path" => $attachment['attachment']['path'],
					"filename" => $attachment['attachment']['filename'],
					"url" => $this->s3Service->getTemporaryUrl($attachment['attachment']['url'], 'inspection-attachments'),
					"size" => $attachment['attachment']['size'],
					"mime_type" => $attachment['attachment']['mime_type'],
				];
			}
		})->toArray();
		return [
			'inspection' => [
				'id' => $inspection->id,
				'project_id' => $inspection->project_id,
				'dynamic_form_id' => $inspection->dynamic_form_id,
				'name' => $inspection->name,
				'description' => $inspection->description,
				'inspection_type' => $inspection->inspection_type,
				'dynamic_data' => json_decode($inspection->dynamic_data, true),
				'attachments' => $attachments,
				'created_by' => $inspection->creator->name,
				'created_by_role' => isset($inspection->creator->roles[0]->name) ? $inspection->creator->roles[0]->name : 'N/A',
				'updated_by' => $inspection->creator->name,
				'created_at' => Carbon::parse($inspection->created_at)->format('d F Y, h:i A'),
				'updated_at' => Carbon::parse($inspection->updated_at)->format('d F Y, h:i A'),
				'signature' => $inspection->signature,
			],
			'project' => [
				'id' => $inspection->project->id,
				'project_id' => $inspection->project->project_id,
				'project_name' => $inspection->project->project_name,
				'status' => $inspection->project->status,
				'customer_id' => $inspection->project->customer_id,
				'type' => $inspection->project->type,
				'project_value' => $inspection->project->project_value,
				'start_date' => $inspection->project->start_date,
				'end_date' => $inspection->project->end_date,
				'dynamic_values' => $inspection->project->dynamic_values,
				'created_by' => $inspection->project->created_by,
				'updated_by' => $inspection->project->updated_by,
				'created_at' => Carbon::parse($inspection->project->created_at)->format('d F Y, h:i A'),
				'updated_at' => Carbon::parse($inspection->project->updated_at)->format('d F Y, h:i A'),
			],
		];
	}

	public function generateIncidentReport($id)
	{
		$incident = $this->incidentRepository->getIncidentById($id);
		$incidentEmployees = json_decode($incident->employee_ids ?? '[]', true);
		if (isset($incidentEmployees) && count($incidentEmployees) > 0) {
			$incidentEmployees = $this->userRepository->findUserWithId($incidentEmployees);
		} else {
			$incidentEmployees = [];
		}
		$attachments = json_decode($incident->attachments ?? '[]', true);
		$attachments = collect($attachments)->map(function ($attachment) {
			return [
				"path" => $attachment['path'],
				"filename" => $attachment['filename'],
				"url" => $this->s3Service->getTemporaryUrl($attachment['url'], 'incident-attachments'),
				"size" => $attachment['size'],
				"mime_type" => $attachment['mime_type'],
			];
		})->toArray();
		return [
			'incident' => [
				'id' => $incident->id,
				'project_id' => $incident->project_id,
				'incident_name' => $incident->incident_name,
				'status' => $incident->status,
				'recordable' => $incident->recordable ? 'Yes' : 'No',
				'attachments' => $attachments,
				'incident_date' => $incident->incident_date,
				'incident_time' => $incident->incident_time,
				'illness_injury_type' => $incident->illness_injury_type,
				'incident_location' => $incident->incident_location,
				'employee_ids' => $incidentEmployees,
				'date_of_hire' => $incident->date_of_hire,
				'injury_description' => $incident->injury_description,
				'activity_prior' => $incident->activity_prior,
				'incident_recount' => $incident->incident_recount,
				'body_effect' => $incident->body_effect,
				'harm_source' => $incident->harm_source,
				'treated_in_er' => $incident->treated_in_er,
				'hospitalized' => $incident->hospitalized,
				'incident_outcome' => $incident->incident_outcome,
				'days_away_from_work' => $incident->days_away_from_work,
				'job_transfer_days' => $incident->job_transfer_days,
				'date_of_death' => $incident->date_of_death,
				'signature' => $incident->signature,
				'created_at' => Carbon::parse($incident->created_at)->format('d F Y, h:i A'),
				'updated_at' => Carbon::parse($incident->updated_at)->format('d F Y, h:i A'),
				'created_by' => $incident->creator->name,
			],
			'project' => [
				'id' => $incident->project->id,
				'project_id' => $incident->project->project_id,
				'project_name' => $incident->project->project_name,
			],
		];
	}
}
