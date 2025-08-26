<?php

namespace App\Services;

use App\Helpers\ActivityLogger;
use App\Http\Resources\ProjectResource;
use App\Repository\MaterialRepository;
use App\Repository\ProjectRepository;
use App\Repository\UserRepository;
use App\Repository\SurveyRepository;
use App\Repository\TimeCardRepository;
use App\Repository\DailyLogRepository;
use App\Repository\UnitRepository;
use App\Repository\EquipmentRepository;
use App\Repository\EmployeeRepository;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use App\Services\S3Service;
use App\Services\FileService;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class ProjectService
{
	protected ProjectRepository $projectRepository;
	protected UserRepository $userRepository;
	protected DailyLogRepository $dailyLogRepository;
	protected TimeCardRepository $timeCardRepository;
	protected MaterialRepository $materialRepository;
	protected SurveyRepository $surveyRepository;
	protected UnitRepository $unitRepository;
	protected EquipmentRepository $equipmentRepository;
	protected EmployeeRepository $employeeRepository;
	protected $s3Service;
	protected $fileService;
	protected $notificationService;
	public function __construct(
		ProjectRepository $projectRepository,
		UserRepository $userRepository,
		TimeCardRepository $timeCardRepository,
		MaterialRepository $materialRepository,
		SurveyRepository $surveyRepository,
		UnitRepository $unitRepository,
		DailyLogRepository $dailyLogRepository,
		S3Service $s3Service,
		EquipmentRepository $equipmentRepository,
		EmployeeRepository $employeeRepository,
		FileService $fileService,
		NotificationService $notificationService,
	) {
		$this->timeCardRepository = $timeCardRepository;
		$this->userRepository = $userRepository;
		$this->projectRepository = $projectRepository;
		$this->materialRepository = $materialRepository;
		$this->surveyRepository = $surveyRepository;
		$this->unitRepository = $unitRepository;
		$this->dailyLogRepository = $dailyLogRepository;
		$this->equipmentRepository = $equipmentRepository;
		$this->employeeRepository = $employeeRepository;
		$this->s3Service = $s3Service;
		$this->fileService = $fileService;
		$this->notificationService = $notificationService;
	}
	public function handleAddProject($request)
	{
		$validatedData = $request->validate([
			'projectId' => 'required|string|max:255|unique:projects,project_id',
			'projectName' => 'required|string|max:255|unique:projects,project_name',
			'projectStatus' => 'required',
			'customer' => 'required|string|max:255',
			// 'location' => 'nullable|string',
			// 'city' => 'nullable|string',
			// 'state' => 'nullable|string',
			// 'country' => 'nullable|string',
			'dynamic_values' => 'nullable',
			'projectType' => 'required|string|max:255',
			'projectValue' => 'numeric',
			'startDate' => 'nullable|date',
			'endDate' => 'nullable|date|after:startDate',
			'multipleLocations' => 'nullable|array',
			'currency_id' => 'required|exists:currencies,id',
			// 'lat' => 'nullable|numeric',
			// 'lng' => 'nullable|numeric',
		]);
		$project = $this->projectRepository->create($validatedData);
		$file = $this->fileService->handleCreateFolder(null, ['name' => $validatedData['projectName']]);
		$this->fileService->storeProjectFolder($file->id, $project->id);

		$projectLocations = [];
		foreach ($validatedData['multipleLocations'] as $location) {
			$projectLocations[] = [
				'project_id' => $project->id,
				'location' => $location['location'] ?? null,
				'city' => $location['city'] ?? null,
				'state' => $location['state'] ?? null,
				'country' => $location['country'] ?? null,
			];
		}
		$this->projectRepository->bulkInsertProjectLocation($projectLocations);
		ActivityLogger::log(
			module: 'project',
			action: 'created',
			recordId: $project->id,
			description: "Created Project {$project->project_name}",
			changes: [
				'before' => null,
				'after'  => $project,
			]
		);
		return $project;
	}

	public function handleDeleteProject($id)
	{
		$project = $this->projectRepository->delete($id);
		return $project;
	}

	public function handleGetAllProject($request)
	{
		[$start, $end] = explode('-', $request['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$project = $this->projectRepository->getAll($start, $limit);
		$project = ProjectResource::collection($project);
		return $project;
	}

	public function handleGetDailyLogs($projectId)
	{
		$dailyLogs = $this->projectRepository->getDailyLogs($projectId);
		return $dailyLogs;
	}

	public function handleGetProjectById($id)
	{
		$project = $id ? $this->projectRepository->getById($id) : '';
		return $project;
	}

	public function handleUpdateProject($request, $id)
	{
		$validatedData = $request->validate([
			'projectId' => 'required|string|max:255|',
			'projectName' => 'required|string|max:255',
			'projectStatus' => 'required|string|max:255',
			'projectType' => 'required|string|max:255',
			'projectValue' => 'required|numeric',
			'customer' => 'required|string|max:255',
			// 'location' => 'nullable|string',
			// 'city' => 'nullable|string',
			// 'state' => 'nullable|string',
			// 'country' => 'nullable|string',
			'startDate' => 'nullable|date',
			'endDate' => 'nullable|date|after:startDate',
			'dynamic_values' => 'nullable',
			'multipleLocations' => 'nullable|array',
			'currency_id' => 'nullable|exists:currencies,id',
		]);
		if (isset($validatedData['multipleLocations'])) {
			$existingLocations = $this->projectRepository->getProjectLocations($id);
			$existingLocationsIds = $existingLocations->pluck('id')->toArray();
			$locationsIdsToRemove = array_diff(
				$existingLocationsIds,
				array_column($validatedData['multipleLocations'], 'id'),
			);
			if (count($locationsIdsToRemove) > 0) {
				$this->projectRepository->deleteProjectLocations($locationsIdsToRemove);
			}
			foreach ($validatedData['multipleLocations'] as $location) {
				if (isset($location['id'])) {
					$locationData = [
						'location' => $location['location'] ?? null,
						'city' => $location['city'] ?? null,
						'state' => $location['state'] ?? null,
						'country' => $location['country'] ?? null,
					];
					$this->projectRepository->updateProjectSiteLocation($location['id'], $locationData);
				} else {
					$locationData = [
						'location' => $location['location'] ?? null,
						'city' => $location['city'] ?? null,
						'state' => $location['state'] ?? null,
						'country' => $location['country'] ?? null,
					];
					$this->projectRepository->addProjectLocation($locationData, $id);
				}
			}
		}
		$project = $this->projectRepository->update($id, $validatedData);
		ActivityLogger::log(
			module: 'project',
			action: 'updated',
			recordId: $project->id,
			description: "Updated Project {$project->project_name}",
			changes: [
				'before' => $validatedData,
				'after'  => $project,
			]
		);
		return $project;
	}
	public function handleGetDailyLogById($id, $projectId)
	{
		$dailyLog = $this->projectRepository->getDailyLogById($id);
		if ($dailyLog->dailyLogCondition && $dailyLog->dailyLogCondition->users_id) {
			$usersId = json_decode($dailyLog->dailyLogCondition->users_id, true);
			$dailyLog->peoples = $this->employeeRepository->findEmployeeWithId($usersId);
		} else {
			$dailyLog->peoples = [];
		}
		$timeCards = $this->timeCardRepository->findTimeCardByLogId($projectId, $dailyLog->arrival_date);
		// $deliveredMaterial = $this->materialRepository->getAllDeliveredMaterial($dailyLog->id);
		// $dailyLog->deliveredMaterial = $deliveredMaterial;
		$dailyLog->timeCards = $timeCards ?? [];
		return $dailyLog;
	}

	public function handleGetDeliveredMaterial($id)
	{
		$deliveredMaterial = $this->materialRepository->getAllDeliveredMaterial($id);
		return $deliveredMaterial;
	}

	public function getStructuredMaterialUsedDataList($deliveredMaterial)
	{
		return array_reduce(
			$deliveredMaterial->toArray(),
			function ($carry, $item) {
				foreach ($item['delivered_material_item'] as $deliveredMaterialItem) {
					$carry[] = [
						'id' => $deliveredMaterialItem['id'],
						'material_id' => $deliveredMaterialItem['material_id'],
						'material_name' => $deliveredMaterialItem['material']['name'],
						'unit' => $deliveredMaterialItem['unit']['name'],
						'unit_id' => $deliveredMaterialItem['unit']['id'],
						'quantity' => $deliveredMaterialItem['quantity'],
					];
				}
				return $carry;
			},
			[],
		);
	}

	public function handleGetNotes($id, $projectId)
	{
		return $this->materialRepository->getAllNotes($id, $projectId);
	}

	public function handleGetUnits()
	{
		return $this->unitRepository->getAllUnits();
	}

	public function handleGetUsedMaterial($id, $projectId)
	{
		$usedMaterial = $this->materialRepository->getAllUsedMaterial($id, $projectId);
		return $usedMaterial;
	}

	public function removeUsedQuantity($materialId, $existUsedQuantity)
	{
		if ($materialId) {
			$deliveredMaterial = $this->materialRepository->getDeliveredMaterial($materialId);
			$updatedQuantity = max(0, ($deliveredMaterial->quantity_used ?? 0) - $existUsedQuantity);
			$this->materialRepository->updateDeliveredMaterial($materialId, [
				'quantity_used' => $updatedQuantity,
			]);
		}
	}

	public function handleDeleteUsedMaterial($id, $materialId, $existUsedQuantity)
	{
		// $this->removeUsedQuantity($materialId, $existUsedQuantity);
		$deletedMaterial = $this->materialRepository->deleteUsedMaterial($id);
		return $deletedMaterial;
	}

	public function handleGetUsersByProjectId($id)
	{
		$users = $this->projectRepository->getUsersByProjectId($id);
		return $users;
	}

	protected function sendNotification($userId, $type, $project, $redirectUrl = null)
	{
		$notificationData = [
			'type' => $type,
			'title' => '',
			'description' => '',
			'user_id' => $userId,
			'url' => $redirectUrl ?? '',
		];
		$user = Auth::user();
		if ($type == 'project_assigned') {
			$notificationData['title'] = 'Assigned to ' . $project->project_name . ' project';
			$notificationData['description'] = 'You have been assigned to a ' . $project->project_name . ' project by ' . $user->name;
			$notificationData['url'] = route('project-details', $project->project_id);
		}
		if ($type == 'project_removed') {
			$notificationData['title'] = 'Removed from ' . $project->project_name . ' project';
			$notificationData['description'] = 'You have been removed from a ' . $project->project_name . ' project by ' . $user->name;
		}
		if ($type == 'issue_concern_add') {
			$notificationData['title'] = 'New Issue Concern Added';
			$notificationData['description'] = 'A new issue has been added and needs your attention on ' . $project->project_name . ' project';
		}
		return $this->notificationService->handleCreateNotificationForMultipleUserCustom($notificationData);
	}

	public function handleAssignUser($request)
	{
		$validatedData = $request->validate([
			'added' => 'array',
			'added.*' => 'integer',
			'removed' => 'array',
			'removed.*' => 'integer',
			'roleChanges' => 'array',
			'roleChanges.*.userId' => 'integer',
			'roleChanges.*.roleId' => 'integer',
			'projectId' => 'required|integer',
		]);
		$project = $this->projectRepository->findProject($validatedData['projectId']);
		if (isset($validatedData['added']) && !empty($validatedData['added'])) {
			$project = $this->projectRepository->assignUser($validatedData['added'], $project);
			$this->sendNotification($validatedData['added'], 'project_assigned', $project);
			ActivityLogger::log(
				module: 'project',
				action: 'assigned',
				recordId: $project->id,
				description: "Assigned User to Project {$project->project_name}, assigned to project team",
				changes: [
					'before' => null,
					'after'  => $validatedData['added'],
				]
			);
		}
		if (isset($validatedData['removed']) && !empty($validatedData['removed'])) {
			$project = $this->projectRepository->removeUser($validatedData['removed'], $project);
			$this->sendNotification($validatedData['removed'], 'project_removed', $project);
			ActivityLogger::log(
				module: 'project',
				action: 'removed',
				recordId: $project->id,
				description: "Removed User from Project {$project->project_name}, assigned to project team",
				changes: [
					'before' => null,
					'after'  => $validatedData['removed'],
				]
			);
		}
		if (isset($validatedData['roleChanges']) && !empty($validatedData['roleChanges'])) {
			$project = $this->projectRepository->assignRole($validatedData['roleChanges'], $project);
			ActivityLogger::log(
				module: 'project',
				action: 'updated',
				recordId: $project->id,
				description: "Updated user roles in Project {$project->project_name}, assigned to project team",
				changes: [
					'before' => null,
					'after'  => $validatedData['roleChanges'],
				]
			);
		}
		return $project;
	}

	public function handleRemoveUsers($request)
	{
		$validatedData = $request->validate([
			'userId' => 'required|integer',
			'projectId' => 'required|integer',
		]);

		$project = $this->projectRepository->findProject($validatedData['projectId']);
		$project->users()->detach($validatedData['userId']);

		return $project;
	}

	public function handleDailyLogStore($request)
	{
		$validatedData = $request->validate([
			'projectId' => 'required|integer',
			'arrivalDate' =>
			'required|date|unique:daily_logs,arrival_date,NULL,id,project_id,' .
				$request->projectId .
				',supervisor_id,' .
				$request->supervisorId,
			'arrivalTime' => 'required|string',
			'supervisorId' => 'required|integer',
		]);
		$dailyLog = $this->projectRepository->createDailyLog($validatedData);
		ActivityLogger::log(
			module: 'daily_log',
			action: 'created',
			recordId: $dailyLog->id,
			description: "Created Daily Log for {$dailyLog->project->project_name}",
			changes: [
				'before' => null,
				'after'  => $dailyLog,
			]
		);
		return $dailyLog;
	}

	/**
	 * Automatically create daily logs for all active projects
	 * @return array Array of created daily logs
	 */
	public function createAutomaticDailyLogs()
	{
		// Get all active projects (not completed)
		$activeProjects = $this->projectRepository->getActiveProjects();
		$createdLogs = [];

		foreach ($activeProjects as $project) {
			// Check if a log already exists for today for this project
			$today = now()->format('Y-m-d');
			$existingLog = $this->projectRepository->findDailyLog($project->id, $today);

			if (!$existingLog) {
				// Create default log data
				$logData = [
					'projectId' => $project->id,
					'date' => $today,
					'supervisor_id' => $project->supervisor_id ?? 1, // Default or project supervisor
					'shift_start' => '08:00', // Default shift start
					'shift_end' => '17:00', // Default shift end
					'safety_briefing_conducted' => false,
					'safety_notes' => null,
					'overall_completion_percentage' => $project->overall_completion_percentage ?? 0,
					'supervisor_notes' => null,
				];

				$createdLogs[] = $this->projectRepository->createDailyLog($logData);
			}
		}

		return $createdLogs;
	}

	public function handleDailyLogById($id, $logId)
	{
		// $dailyLog = $this->projectRepository->findDailyLog($id, $logId);
		// dd($id, $logId);
		// return $dailyLog;
	}

	public function handleGetEquipmentByLogId($id, $logId, $limit)
	{
		[$start, $end] = explode('-', $limit);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$equipment = $this->projectRepository->getEquipmentByLogId($id, $logId, $start, $limit);
		return $equipment;
	}

	//materials
	public function handleGetMaterials()
	{
		return $this->materialRepository->getAllMaterials();
	}

	public function handleAddNotes($request)
	{
		$validatedData = $request->validate([
			'notes' => 'required|string',
			'daily_log_id' => 'required|integer',
			'project_id' => 'required|integer',
		]);
		return $this->materialRepository->addNotes($validatedData);
	}

	public function handleAddEquipmentsNotes($request)
	{
		$validatedData = $request->validate([
			'notes' => 'required|string',
			'daily_log_id' => 'required|integer',
			'project_id' => 'required|integer',
		]);
		return $this->equipmentRepository->addEquipmentsNotes($validatedData);
	}
	public function handleAddMaterials($request)
	{
		$validatedData = $request->validate([
			'name' => 'required|unique:materials,name',
		]);
		return $this->materialRepository->addMaterial($validatedData);
	}

	public function handleAddDeliveredMaterials($request)
	{
		// Use Validator directly for full control
		$validator = Validator::make($request->all(), [
			'delivered_by' => 'required|string',
			'delivered_time' => 'nullable|string',
			'delivered_notes' => 'nullable|string',
			'materials' => 'required|array',
			'materials.*.material_id' => 'required|exists:materials,id',
			'materials.*.name' => 'required|string',
			'materials.*.uom' => 'required|string',
			'materials.*.quantity' => 'required|numeric',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'project_id' => 'required|exists:projects,id',
		], [
			'materials.*.material_id.required' => 'Material is required',
			'materials.*.material_id.exists' => 'Material does not exist',
			'materials.*.name.required' => 'Material name is required',
			'materials.*.uom.required' => 'Material unit of measure is required',
			'materials.*.quantity.required' => 'Material quantity is required',
			'materials.*.quantity.numeric' => 'Material quantity must be a number',
		]);

		// Add custom duplicate material_id validation (lightweight)
		$validator->after(function ($validator) use ($request) {
			$materialIds = collect($request->input('materials'))->pluck('material_id');
			if ($materialIds->count() !== $materialIds->unique()->count()) {
				$validator->errors()->add('materials', 'Duplicate materials are not allowed.');
			}
		});

		// Handle validation failure
		if ($validator->fails()) {
			return back()->withErrors($validator)->withInput();
		}

		$validatedData = $validator->validated();

		// Continue with your logic
		$response = $this->materialRepository->storeDeliveredMaterial($validatedData);
		ActivityLogger::log(
			module: 'delivered_materials',
			action: 'created',
			recordId: $response->id,
			description: "Created Delivered Material for {$response->project->project_name} project on created daily log at " . \Carbon\Carbon::parse($response->dailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleUpdateDeliveredMaterials($request)
	{
		// Use Validator to allow appending custom logic
		$validator = Validator::make($request->all(), [
			'id' => 'required|exists:delivered_materials,id',
			'materials' => 'required|array',
			'materials.*.id' => 'nullable|exists:delivered_material_items,id',
			'materials.*.material_id' => 'required|exists:materials,id',
			'materials.*.name' => 'required|string',
			'materials.*.uom' => 'required|string',
			'materials.*.quantity' => 'required|numeric',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'project_id' => 'required|exists:projects,id',
			'delivered_by' => 'required|string',
			'delivered_time' => 'nullable|string',
			'delivered_notes' => 'nullable|string',
		], [
			'materials.*.material_id.required' => 'Material is required',
			'materials.*.material_id.exists' => 'Material does not exist',
			'materials.*.name.required' => 'Material name is required',
			'materials.*.uom.required' => 'Material unit of measure is required',
			'materials.*.quantity.required' => 'Material quantity is required',
			'materials.*.quantity.numeric' => 'Material quantity must be a number',
		]);

		// Custom validation: ensure no duplicate material_id entries
		$validator->after(function ($validator) use ($request) {
			$materialIds = collect($request->input('materials'))->pluck('material_id');
			if ($materialIds->count() !== $materialIds->unique()->count()) {
				$validator->errors()->add('materials', 'Duplicate materials are not allowed.');
			}
		});

		if ($validator->fails()) {
			return back()->withErrors($validator)->withInput();
		}

		$validatedData = $validator->validated();

		// Update and log activity
		$response = $this->materialRepository->updateDeliveredMaterial($validatedData['id'], $validatedData);
		$deliveredMaterial = $this->materialRepository->getDeliveredMaterial($validatedData['id']);
		ActivityLogger::log(
			module: 'delivered_materials',
			action: 'updated',
			recordId: $validatedData['id'],
			description: "Updated Delivered Material for {$deliveredMaterial->project->project_name} project on created daily log at " . \Carbon\Carbon::parse($deliveredMaterial->dailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleDeleteDeliveredMaterials($id)
	{
		$response = $this->materialRepository->getDeliveredMaterial($id);
		ActivityLogger::log(
			module: 'delivered_materials',
			action: 'deleted',
			recordId: $id,
			description: "Deleted Delivered Material for {$response->project->project_name} project on created daily log at " . \Carbon\Carbon::parse($response->dailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $response,
			]
		);
		return $this->materialRepository->deleteDeliveredMaterial($id);
	}

	private function changeUsedQuantity($id, $quantity)
	{
		if ($id) {
			// Get the current delivered material
			$deliveredMaterial = $this->materialRepository->getDeliveredMaterial($id);

			// Add the new quantity to the existing quantity
			$updatedQuantity = ($deliveredMaterial->quantity_used ?? 0) + $quantity;

			$this->materialRepository->updateDeliveredMaterial($id, [
				'quantity_used' => $updatedQuantity,
			]);
		}
	}
	public function updateQuantity($id, $existUsedQuantity, $newQuantity)
	{
		$deliveredMaterial = $this->materialRepository->getDeliveredMaterial($id);
		// First subtract the existing used quantity, then add the new quantity
		$updatedQuantity = max(0, ($deliveredMaterial->quantity_used ?? 0) - $existUsedQuantity) + $newQuantity;
		$this->materialRepository->updateDeliveredMaterial($id, [
			'quantity_used' => $updatedQuantity,
		]);
	}

	public function handleAddUsedMaterials($request)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|exists:projects,id',
			'material_name' => 'required|string',
			'material_id' => 'required|exists:materials,id',
			'unit_id' => 'required|exists:units,id',
			'quantity_used' => 'required|numeric',
			'notes' => 'nullable|string',
			'uom' => 'nullable|string',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'maximumQuantity' => 'nullable|numeric',
			'delivered_material_id' => 'nullable',
		]);
		// $this->changeUsedQuantity($validatedData['delivered_material_id'], $validatedData['quantity_used']);
		$structureData = [
			'daily_log_id' => $validatedData['daily_log_id'],
			'project_id' => $validatedData['project_id'],
			'material_id' => $validatedData['material_id'],
			'unit_id' => $validatedData['unit_id'],
			'quantity_used' => $validatedData['quantity_used'],
			'notes' => $validatedData['notes'] ?? null,
		];
		$response = $this->materialRepository->storeUsedMaterial($structureData);
		ActivityLogger::log(
			module: 'used_materials',
			action: 'created',
			recordId: $response->id,
			description: "Created Used Material {$response->material->name} for {$response->project->project_name} project on created daily log at " . \Carbon\Carbon::parse($response->dailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleUpdateUsedMaterial($id, $request)
	{
		$validatedData = $request->validate([
			'quantity_used' => 'required|numeric',
			'notes' => 'nullable|string',
			'material_id' => 'required|exists:materials,id',
			'unit_id' => 'required|exists:units,id',
		]);
		// $this->updateQuantity(
		// 	$request->delivered_material_id,
		// 	$request->exist_used_quantity,
		// 	$validatedData['quantity_used'],
		// );

		$structureData = [
			'quantity_used' => $validatedData['quantity_used'],
			'notes' => $validatedData['notes'] ?? null,
			'material_id' => $validatedData['material_id'],
			'unit_id' => $validatedData['unit_id'],
		];
		return $this->materialRepository->updateUsedMaterial($id, $validatedData);
	}

	public function handleGetEquipments()
	{
		return $this->equipmentRepository->getEquipments();
	}

	public function handleGetDeliveredEquipments($logId, $projectId)
	{
		return $this->equipmentRepository->getDeliveredEquipments($logId, $projectId);
	}

	public function handleGetEquipmentNotes($logId, $projectId)
	{
		return $this->equipmentRepository->getEquipmentNotes($logId, $projectId);
	}

	public function handleGetUsedEquipments($logId, $projectId)
	{
		$usedEquipments = $this->equipmentRepository->getUsedEquipments($logId, $projectId);
		foreach ($usedEquipments as $equipment) {
			if ($equipment->operator_ids) {
				$userIds = json_decode($equipment->operator_ids, true);
				$equipment->operators = $this->employeeRepository->findEmployeeWithId($userIds);
			} else {
				$equipment->operators = [];
			}
		}
		return $usedEquipments;
	}

	public function handleAddUsedEquipments($request)
	{
		$validatedData = $request->validate([
			'equipment_id' => 'required|exists:equipments,id',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'project_id' => 'required|exists:projects,id',
			'cost_code' => 'required|string',
			'equipment_name' => 'required|string',
			'quantity_used' => 'required|numeric',
			'description' => 'nullable|string',
		]);
		$response = $this->equipmentRepository->storeUsedEquipment($validatedData);
		ActivityLogger::log(
			module: 'used_equipments',
			action: 'created',
			recordId: $response->id,
			description: "Created Used Equipment {$response->Equipments->name} for {$response->Project->project_name} project on created daily log at " . \Carbon\Carbon::parse($response->DailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleUpdateUsedEquipments($request)
	{
		$validatedData = $request->validate([
			'id' => 'required|exists:used_equipments,id',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'project_id' => 'required|exists:projects,id',
			'operator_ids' => 'nullable|string',
			'hours' => 'nullable|numeric',
		]);
		$response = $this->equipmentRepository->updateUsedEquipment($validatedData);
		$equipmentUsed = $this->equipmentRepository->getUsedEquipmentsById($validatedData['id']);
		ActivityLogger::log(
			module: 'used_equipments',
			action: 'updated',
			recordId: $validatedData['id'],
			description: "Updated Used Equipment {$equipmentUsed->Equipments->name} operators in {$equipmentUsed->Project->project_name} project on created daily log at " . \Carbon\Carbon::parse($equipmentUsed->DailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => $equipmentUsed,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleUpdateEquipmentsHours($request)
	{
		$validatedData = $request->validate([
			'id' => 'required|exists:used_equipments,id',
			'hours' => 'required|numeric',
		]);
		$response = $this->equipmentRepository->updateUsedEquipment($validatedData);
		$equipmentUsed = $this->equipmentRepository->getUsedEquipmentsById($validatedData['id']);
		ActivityLogger::log(
			module: 'used_equipments',
			action: 'updated',
			recordId: $validatedData['id'],
			description: "Updated Used Equipment  {$equipmentUsed->Equipments->name} hours in for {$equipmentUsed->Project->project_name} project on created daily log at " . \Carbon\Carbon::parse($equipmentUsed->DailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => $equipmentUsed,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleRemoveUsedEquipments($id)
	{
		$equipmentUsed = $this->equipmentRepository->getUsedEquipmentsById($id);
		ActivityLogger::log(
			module: 'used_equipments',
			action: 'deleted',
			recordId: $id,
			description: "Deleted Used Equipment {$equipmentUsed->Equipments->name} for {$equipmentUsed->Project->project_name} project on created daily log at " . \Carbon\Carbon::parse($equipmentUsed->DailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => $equipmentUsed,
				'after'  => null,
			]
		);
		return $this->equipmentRepository->deleteUsedEquipment($id);
	}

	public function handleAddEquipments($request)
	{
		$validatedData = $request->validate([
			'name' => 'required|string',
			'description' => 'nullable|string',
			'active' => 'nullable|boolean',
		]);
		return $this->equipmentRepository->storeEquipment($validatedData);
	}

	public function handleAddDeliveredEquipments($request)
	{
		$validatedData = $request->validate([
			'equipment_id' => 'required|exists:equipments,id',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'project_id' => 'required|exists:projects,id',
		]);
		$response = $this->equipmentRepository->storeDeliveredEquipment($validatedData);
		ActivityLogger::log(
			module: 'delivered_equipments',
			action: 'created',
			recordId: $response->id,
			description: "Created Delivered Equipment {$response->Equipments->name} for {$response->Project->project_name} project on daily log created at " . \Carbon\Carbon::parse($response->DailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleUpdateDeliveredEquipments($id, $request)
	{
		$validatedData = $request->validate([
			'id' => 'required|exists:delivered_equipments,id',
			'delivered_by' => 'nullable|string',
			'time' => 'nullable|string',
			'return_status' => 'nullable|string|in:show_until_returned,returned',
			'notes' => 'nullable|string',
			'ownership_status' => 'nullable|string|in:owned,rental',
		]);
		$response = $this->equipmentRepository->updateDeliveredEquipment($id, $validatedData);
		$equipment = $this->equipmentRepository->getEquipmentDeliveredById($validatedData['id']);
		ActivityLogger::log(
			module: 'delivered_equipments',
			action: 'updated',
			recordId: $validatedData['id'],
			description: "Updated Delivered Equipment {$equipment->Equipments->name} for {$equipment->Project->project_name} project on created daily log at " . \Carbon\Carbon::parse($equipment->DailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => $equipment,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleDeleteDeliveredEquipments($id)
	{
		$equipment = $this->equipmentRepository->getEquipmentDeliveredById($id);
		ActivityLogger::log(
			module: 'delivered_equipments',
			action: 'deleted',
			recordId: $id,
			description: "Deleted Delivered Equipment {$equipment->Equipments->name} for {$equipment->Project->project_name} project on created daily log at " . \Carbon\Carbon::parse($equipment->DailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => $equipment,
				'after'  => null,
			]
		);
		return $this->equipmentRepository->deleteDeliveredEquipment($id);
	}

	//issues

	public function handleGetIssues($logId, $projectId)
	{
		$issues = $this->materialRepository->getIssues($logId, $projectId);
		foreach ($issues as $issue) {
			$issue->time = $issue->time ? date('M d, Y h:i A', strtotime($issue->time)) : null;
			if (!empty($issue->team)) {
				$teamIds = json_decode($issue->team, true);
				$teamMembers = isset($teamIds) ? $this->employeeRepository->findEmployeeWithId($teamIds) : [];
				$issue->teamMembers = $teamMembers;
			} else {
				$issue->teamMembers = [];
			}
		}
		return $issues;
	}
	public function handleAddIssues($request)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|exists:projects,id',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'category' => 'required|string',
			'type' => 'required|string|in:Critical,Major,Minor,Observation',
			'description' => 'required|string',
			'team' => 'required|array',
			'attachments.*' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg,pdf,doc,docx,xls,xlsx,csv|max:2048',
			'project_name' => 'nullable|string',
			'daily_log_created_at' => 'nullable|string',
			'team_user_to_notify' => 'nullable|array',
		], [
			'team' => 'At least one team member is required',
			'attachments.*.max' => 'The attachments may not be greater than 2MB.',
		]);
		$usersToNotify = isset($validatedData['team_user_to_notify']) ? $validatedData['team_user_to_notify'] : [];
		if ($request->hasFile('attachments')) {
			$attachmentUrls = [];
			foreach ($request->file('attachments') as $attachment) {
				$filename = $this->s3Service->generateUniqueFilename($attachment);
				$path = $this->s3Service->storeAttachmentInS3($attachment, $filename, 'issues-attachments');
				$attachmentUrls[] = $this->s3Service->generateS3Url($path);
			}
			$validatedData['attachments'] = json_encode($attachmentUrls);
		}
		$validatedData['team'] = $validatedData['team'] ? json_encode($validatedData['team']) : null;
		$validatedData['time'] = now();
		$issue = $this->materialRepository->storeIssue($validatedData);
		if (count($usersToNotify) > 0) {
			$redirectUrl = $validatedData['daily_log_id']
				? route('daily-log-details', [
					'id' => $validatedData['project_id'],
					'logId' => $validatedData['daily_log_id'],
				])
				: null;
			$project = $this->projectRepository->findProject($validatedData['project_id']);
			$this->sendNotification($usersToNotify, 'issue_concern_add', $project, $redirectUrl);
		}
		ActivityLogger::log(
			module: 'issues',
			action: 'created',
			recordId: $issue->id,
			description: "Created Issue {$issue->description} for {$issue->project->project_name} project on daily log created at " . \Carbon\Carbon::parse($issue->dailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $issue,
			]
		);
		return $issue;
	}

	public function handleDeleteIssue($id)
	{
		$issue = $this->materialRepository->getIssueById($id);
		ActivityLogger::log(
			module: 'issues',
			action: 'deleted',
			recordId: $id,
			description: "Deleted Issue {$issue->description} for {$issue->project->project_name} project on daily log created at " . \Carbon\Carbon::parse($issue->dailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => $issue,
				'after'  => null,
			]
		);
		return $this->materialRepository->deleteIssue($id);
	}

	//survey
	public function handleGetSurvey($logId, $projectId)
	{
		return $this->surveyRepository->getSurvey($logId, $projectId);
	}

	private function processAttachments($surveys, $dailyLogId, $existingSurveys = null, $projectId = null)
	{
		foreach ($surveys as $key => $survey) {
			if (isset($survey['attachments']) && $survey['attachments']->isValid()) {
				$attachmentUrls = [];
				if ($existingSurveys) {
					$this->deleteExistingAttachment($survey, $existingSurveys);
				}

				$filename = $this->s3Service->generateUniqueFilename($survey['attachments']);
				$path = $this->s3Service->storeAttachmentInS3($survey['attachments'], $filename, 'survey-attachments');

				$url = $this->s3Service->generateS3Url($path);
				$attachmentUrls[] = [
					'url' => $url,
					'file_name' => $survey['attachments']->getClientOriginalName(),
					'size' => $survey['attachments']->getSize(),
					'mime' => $survey['attachments']->getMimeType(),
					'file_exist' => true,
				];
				$surveys[$key]['attachments'] = $attachmentUrls;
				$user_id = Auth::id();
				$uploadedAttachments = $this->dailyLogRepository->uploadDailyLogAttachments(
					$dailyLogId,
					$surveys[$key],
					$projectId,
					$user_id,
					'SURVEY',
				);
				$surveys[$key]['attachments'] = $uploadedAttachments->first()->id ?? null;
			} elseif ($existingSurveys) {
				$existingSurvey = $existingSurveys->firstWhere('id', $survey['id']);
				$surveys[$key]['attachments'] = $existingSurvey ? $existingSurvey->attachments : null;
			} else {
				$surveys[$key]['attachments'] = null;
			}
		}
		return $surveys;
	}

	private function deleteExistingAttachment($survey, $existingSurveys)
	{
		$existingSurvey = $existingSurveys->firstWhere('id', $survey['id']);
		if ($existingSurvey && $existingSurvey->attachments) {
			$attachmentData = $existingSurvey->attachments;
			if (is_object($attachmentData)) {
				$this->dailyLogRepository->deleteDeletedAttachments($attachmentData->id);
			} elseif (is_numeric($attachmentData)) {
				$this->dailyLogRepository->deleteDeletedAttachments($attachmentData);
			}
			if (is_object($attachmentData) && isset($attachmentData->file_path)) {
				$existingPath = $attachmentData->file_path;
				$existingPath = preg_replace('/^\/zedops-stage/', '', $existingPath);
				Storage::disk('s3')->delete($existingPath);
			}
		}
	}

	public function handleAddSurvey($request)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|exists:projects,id',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'surveys' => 'required|array',
			'surveys.*.question' => 'nullable|string',
			'surveys.*.answers' => 'nullable|string',
			'surveys.*.description' => 'nullable|string',
			'surveys.*.attachments' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg,pdf|max:2048',
		], [
			'surveys.*.attachments.max' => 'The attachments may not be greater than 2MB.',
		]);

		$validatedData['surveys'] = $this->processAttachments(
			$validatedData['surveys'],
			$validatedData['daily_log_id'],
			null,
			$validatedData['project_id'],
		);
		$response = $this->surveyRepository->storeSurveys($validatedData);
		$dailyLog = $this->dailyLogRepository->getDailyLogById($validatedData['daily_log_id']);
		ActivityLogger::log(
			module: 'surveys',
			action: 'created',
			recordId: $response->id,
			description: "Created Survey for {$dailyLog->project->project_name} project on created daily log at " . \Carbon\Carbon::parse($dailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleEditSurvey($request, $id)
	{
		$validatedData = $request->validate([
			'project_id' => 'required|exists:projects,id',
			'daily_log_id' => 'required|exists:daily_logs,id',
			'survey_id' => 'required|exists:surveys,id',
			'surveys' => 'required|array',
			'surveys.*.question' => 'nullable|string',
			'surveys.*.answers' => 'nullable|string',
			'surveys.*.description' => 'nullable|string',
			'surveys.*.attachments' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg,pdf|max:2048',
			'surveys.*.id' => 'nullable|exists:survey_questions,id',
		], [
			'surveys.*.attachments.max' => 'The attachments may not be greater than 2MB.',
		]);

		$existingSurveys = $this->surveyRepository->getSurveysById($request->input('survey_id'));
		$validatedData['surveys'] = $this->processAttachments(
			$validatedData['surveys'],
			$validatedData['daily_log_id'],
			$existingSurveys,
			$validatedData['project_id'],
		);

		$response = $this->surveyRepository->updateSurveys($validatedData, $id);
		$dailyLog = $this->dailyLogRepository->getDailyLogById($validatedData['daily_log_id']);
		ActivityLogger::log(
			module: 'surveys',
			action: 'updated',
			recordId: $response->id,
			description: "Updated Survey for {$dailyLog->project->project_name} project on created daily log at " . \Carbon\Carbon::parse($dailyLog->arrival_date)->format('M j, Y'),
			changes: [
				'before' => $existingSurveys,
				'after'  => $response,
			]
		);
		return $response;
	}

	public function handleDeleteSurvey($id)
	{
		return $this->surveyRepository->deleteSurvey($id);
	}
}
