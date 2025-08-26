<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Survey;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Services\ProjectService;
use App\Services\CustomerService;
use App\Services\UserService;
use App\Services\DailyLogService;
use App\Services\AnalyticsService;
use App\Repository\RoleRepository;
use Illuminate\Support\Facades\Log;
use App\Http\Requests\AttendanceRequest;
use App\Models\DailyLog;
use Illuminate\Support\Facades\Auth;

class ProjectController extends Controller
{
	protected ProjectService $projectService;
	protected CustomerService $customerService;
	protected UserService $userService;
	protected RoleRepository $roleRepository;
	protected DailyLogService $dailyLogService;
	protected AnalyticsService $analyticsService;
	public function __construct(
		ProjectService $projectService,
		CustomerService $customerService,
		UserService $userService,
		RoleRepository $roleRepository,
		DailyLogService $dailyLogService,
		AnalyticsService $analyticsService,
	) {
		$this->projectService = $projectService;
		$this->customerService = $customerService;
		$this->userService = $userService;
		$this->roleRepository = $roleRepository;
		$this->dailyLogService = $dailyLogService;
		$this->analyticsService = $analyticsService;
	}

	public function index(Request $request)
	{
		$customer = $this->customerService->getAllCustomer();
		$params = $request->all() ? $request : ['limit' => '0-10'];
		$project = $this->projectService->handleGetAllProject($params);
		return Inertia::render('Dashboard/ProjectManagement/Index', [
			'customers' => $customer,
			'projects' => $project,
		]);
	}

	public function store(Request $request)
	{
		try {
			$this->projectService->handleAddProject($request);
			return redirect()->back()->with('success', 'Project created successfully');
		} catch (\Exception $e) {
			Log::error($e);
			return redirect()
				->back()
				->withErrors(['error' => $e->getMessage()]);
		}
	}

	public function delete($id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.read-only') || $user->hasPermissionTo('projects.none')) {
			return redirect()->route('404');
		}
		try {
			$this->projectService->handleDeleteProject($id);
			return redirect()->back()->with('success', 'Project deleted successfully');
		} catch (\Exception $e) {
			Log::error($e);
			return redirect()
				->back()
				->withErrors(['error' => $e->getMessage()]);
		}
	}

	public function getAllProject(Request $request)
	{
		$project = $this->projectService->handleGetAllProject($request);
		return response()->json([
			'message' => 'success',
			'status' => true,
			'data' => $project,
		]);
	}

	public function getProjectById(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.none')) {
			return redirect()->route('404');
		}
		if ($user->hasPermissionTo('projects.read-only') || $user->hasPermissionTo('projects.own-data') || $user->hasPermissionTo('projects.all-data')) {
			$project = $this->projectService->handleGetProjectById($id);
			return Inertia::render('ProjectManagement/ManageProjectsPage', [
				'project' => $project,
			]);
		}
	}

	public function getProjectDocument(Request $request, $id)
	{
		$project = $this->projectService->handleGetProjectById($id);
		return Inertia::render('Dashboard/ProjectManagement/Pages/ProjectProfile/Pages/ProjectDocument/index', [
			'project' => $project,
		]);
	}

	public function assignUser(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.team.none') || $user->hasPermissionTo('projects.team.read-only')) {
			return redirect()->back()->withErrors(['error' => 'You don\'t have permission to assign users to projects']);
		}
		$this->projectService->handleAssignUser($request);
		return redirect()->back();
	}

	public function removeUser(Request $request)
	{
		$this->projectService->handleRemoveUsers($request);
		return redirect()->back();
	}

	public function dailyLog(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.none')) {
			return redirect()->route('404');
		}
		try {
			if ($user->hasPermissionTo('projects.dailylog.read-only') || $user->hasPermissionTo('projects.dailylog.own-data') || $user->hasPermissionTo('projects.dailylog.all-data')) {
				$project = $this->projectService->handleGetProjectById($id);
				$dailyLogs = $this->projectService->handleGetDailyLogs($project->id);
				return Inertia::render('ProjectManagement/ManageProjectsPage', [
					'project' => $project,
					'dailyLogs' => $dailyLogs,
				]);
			}
		} catch (\Exception $e) {
			Log::error($e);
			return redirect()
				->back()
				->withErrors($e->getMessage());
		}
	}

	public function dailyLogDetails(Request $request, $id, $logId)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.none') || $user->hasPermissionTo('projects.dailylog.none')) {
			return redirect()->route('404');
		}
		try {
			if ($user->hasPermissionTo('projects.read-only') || $user->hasPermissionTo('projects.own-data') || $user->hasPermissionTo('projects.all-data') || $user->hasPermissionTo('projects.dailylog.read-only') || $user->hasPermissionTo('projects.dailylog.own-data') || $user->hasPermissionTo('projects.dailylog.all-data')) {
				$project = $this->projectService->handleGetProjectById($id);
				$dailyLogDetails = $this->projectService->handleGetDailyLogById($logId, $project->id);
				$units = $this->projectService->handleGetUnits();
				return Inertia::render('ProjectManagement/ManageProjectsPage', [
					'project' => $project,
					'dailyLogDetails' => $dailyLogDetails,
					'units' => $units,
				]);
			}
		} catch (\Exception $e) {
			Log::error($e);
			return redirect()
				->back()
				->withErrors($e->getMessage());
		}
	}

	public function deleteUsedMaterial(Request $request, $id)
	{
		try {
			$this->projectService->handleDeleteUsedMaterial(
				$id,
				$request['material_id'],
				$request['existUsedQuantity'],
			);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function dailyLogPeoples(Request $request, $id, $logId)
	{
		$users = $this->projectService->handleGetUsersByProjectId($id);
		return response()->json([
			'message' => 'success',
			'status' => true,
			'users' => $users,
		]);
	}

	public function dailyLogUpdate(Request $request, $id, DailyLog $logId)
	{
		try {
			$this->dailyLogService->handleUpdate($request, $id, $logId);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function dailyLogConditionUpdate(Request $request, $id, $logId)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to update daily log condition']);
			}
			$this->dailyLogService->handleUpdateDailyLogCondition($request, $logId);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e);
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function dailyLogAttachments(Request $request, $id, $logId)
	{
		try {
			$this->dailyLogService->handleUploadDailyLogAttachments($request, $logId, $id);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function dailyLogAttachmentsRename(Request $request, $id, $logId)
	{
		try {
			$this->dailyLogService->handleRenameDailyLogAttachment($request, $id, $logId);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function dailyLogAttachmentsDelete(Request $request, $id, $logId)
	{
		try {
			$this->dailyLogService->handleDeleteDailyLogAttachment($request, $id, $logId);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function getDailyLogAttachments(Request $request, $id, $logId)
	{
		$attachments = $this->dailyLogService->handleGetDailyLogAttachments($logId, $id, $request['folder_type']);
		return response()->json([
			'message' => 'success',
			'status' => true,
			'attachments' => $attachments,
		]);
	}

	public function dailyLogDashboard(Request $request)
	{
		return Inertia::render('Dashboard/DailyLog/index');
	}

	public function dailyLogStore(Request $request)
	{
		$this->projectService->handleDailyLogStore($request);
		return redirect()->back();
	}

	public function userManagement(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.team.none')) {
			return redirect()->route('404');
		}
		try {
			if ($user->hasPermissionTo('projects.team.read-only') || $user->hasPermissionTo('projects.team.own-data') || $user->hasPermissionTo('projects.team.all-data')) {
				$project = $this->projectService->handleGetProjectById($id);
				$params = $request->all() ? $request : ['limit' => '0-10'];
				$users = $this->userService->handleListGroupedUsers($params);
				$roles = $this->roleRepository->findAllRoles();
				$existingUser = $project->users;
				return Inertia::render('ProjectManagement/ManageProjectsPage', [
					'project' => $project,
					'users' => $users,
					'roles' => $roles,
					'existingUser' => $existingUser,
				]);
			}
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function editProject(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.read-only') || $user->hasPermissionTo('projects.none')) {
			return redirect()->route('404');
		}
		try {
			if ($user->hasPermissionTo('projects.read-only') || $user->hasPermissionTo('projects.own-data') || $user->hasPermissionTo('projects.all-data')) {
				$project = $this->projectService->handleGetProjectById($id);
				$customers = $this->customerService->getAllCustomer();
				return Inertia::render('ProjectManagement/CreateEditProjectPage', [
					'project' => $project,
					'customers' => $customers,
				]);
			}
		} catch (\Exception $e) {
			Log::error($e);
			return redirect()
				->back()
				->withErrors(['error' => $e->getMessage()]);
		}
	}

	public function updateProject(Request $request, $id)
	{
		$this->projectService->handleUpdateProject($request, $id);
		return redirect()->back();
	}

	public function schedule(Request $request, $id)
	{
		return Inertia::render('ProjectManagement/ManageProjectsPage', [
			'project' => [
				'id' => $id,
			],
		]);
	}

	public function allProjects(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.none')) {
				return redirect()->route('404');
			}
			if ($user->hasPermissionTo('projects.read-only') || $user->hasPermissionTo('projects.own-data') || $user->hasPermissionTo('projects.all-data')) {
				$params = $request->all() ? $request : ['limit' => '0-10'];
				$project = $this->projectService->handleGetAllProject($params);
				$projectAnalytics = $this->analyticsService->findAllProjectStatus();
				return Inertia::render('ProjectManagement/AllProjectsPage', [
					'projects' => $project,
					'projectAnalytics' => $projectAnalytics,
				]);
			} else {
				return redirect()->route('404');
			}
		} catch (\Exception $e) {
			Log::error($e);
			return redirect()
				->back()
				->withErrors($e->getMessage());
		}
	}

	public function projectLevelAnalytics($id)
	{
		try {
			$projectAnalytics = $this->analyticsService->findAllProjectStatus($id);
			return response()->json([
				'message' => 'success',
				'status' => true,
				'projectAnalytics' => $projectAnalytics,
			]);
		} catch (\Exception $e) {
			return response()->json([
				'message' => 'error',
				'status' => false,
				'error' => $e->getMessage(),
			]);
		}
	}

	// updated ui functions
	public function createProject()
	{
		return Inertia::render('ProjectManagement/CreateEditProjectPage');
	}

	public function documents(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.document.none')) {
			return redirect()->route('404');
		}
		if ($user->hasPermissionTo('projects.document.read-only') || $user->hasPermissionTo('projects.document.own-data') || $user->hasPermissionTo('projects.document.all-data')) {
			$project = $this->projectService->handleGetProjectById($id);
			return Inertia::render('ProjectManagement/ManageProjectsPage', [
				'project' => $project,
			]);
		}
	}

	public function analytics(Request $request, $id)
	{
		$project = $this->projectService->handleGetProjectById($id);
		return Inertia::render('ProjectManagement/ManageProjectsPage', [
			'project' => $project,
		]);
	}

	//materials
	public function materials(Request $request)
	{
		try {
			$data = $this->projectService->handleGetMaterials();
			$usedMaterial = $this->projectService->handleGetUsedMaterial($request['logId'], $request['projectId']);
			$deliveredMaterial = $this->projectService->handleGetDeliveredMaterial($request['logId']);
			$structuredMaterialUsedDataList = $this->projectService->getStructuredMaterialUsedDataList(
				$deliveredMaterial,
			);
			$notes = $this->projectService->handleGetNotes($request['logId'], $request['projectId']);
			return response()->json(
				data: [
					'message' => 'data fetched successfully',
					'materials' => $data,
					'usedMaterial' => $usedMaterial,
					'deliveredMaterial' => $deliveredMaterial,
					'structuredMaterialUsedDataList' => $structuredMaterialUsedDataList,
					'notes' => $notes,
				],
			);
		} catch (\Exception $e) {
			return response()->json([
				'message' => 'error fetching data',
				'status' => false,
				'error' => $e->getMessage(),
			]);
		}
	}

	public function addNotes(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add notes']);
			}
			$this->projectService->handleAddNotes($request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function addEquipmentsNotes(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add notes']);
			}
			$this->projectService->handleAddEquipmentsNotes($request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function addMaterials(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add used materials']);
			}
			$this->projectService->handleAddMaterials($request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function addDeliveredMaterials(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add delivered materials']);
			}
			$this->projectService->handleAddDeliveredMaterials($request);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateDeliveredMaterials(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to update delivered materials']);
			}
			$this->projectService->handleUpdateDeliveredMaterials($request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteDeliveredMaterials($id)
	{
		try {
			$this->projectService->handleDeleteDeliveredMaterials($id);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function addUsedMaterials(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add used materials']);
			}
			$this->projectService->handleAddUsedMaterials($request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateUsedMaterial(Request $request, $id)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to update used materials']);
			}
			$this->projectService->handleUpdateUsedMaterial($id, $request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	//equipments
	public function equipments(Request $request)
	{
		$data = $this->projectService->handleGetEquipments();
		$deliveredEquipments = $this->projectService->handleGetDeliveredEquipments(
			$request['logId'],
			$request['projectId'],
		);
		$equipmentNotes = $this->projectService->handleGetEquipmentNotes($request['logId'], $request['projectId']);
		$usedEquipment = $this->projectService->handleGetUsedEquipments($request['logId'], $request['projectId']);
		return response()->json(
			data: [
				'message' => 'data fetched successfully',
				'equipments' => $data,
				'deliveredEquipment' => $deliveredEquipments,
				'equipmentNotes' => $equipmentNotes,
				'usedEquipment' => $usedEquipment,
			],
		);
	}

	public function addUsedEquipments(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add used equipments']);
			}
			$this->projectService->handleAddUsedEquipments($request);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateUsedEquipments(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to update used equipments']);
			}
			$this->projectService->handleUpdateUsedEquipments($request);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateEquipmentsHours(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to update equipments hours']);
			}
			$this->projectService->handleUpdateEquipmentsHours($request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function removeUsedEquipments($id)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to remove used equipments']);
			}
			$this->projectService->handleRemoveUsedEquipments($id);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function addEquipments(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add equipments']);
			}
			$this->projectService->handleAddEquipments($request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function addDeliveredEquipments(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add delivered equipments']);
			}
			$this->projectService->handleAddDeliveredEquipments($request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateDeliveredEquipments(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add used materials']);
			}
			$this->projectService->handleUpdateDeliveredEquipments($request['id'], $request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteDeliveredEquipments($id)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to delete delivered equipments']);
			}
			$this->projectService->handleDeleteDeliveredEquipments($id);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	//issues
	public function getIssues(Request $request)
	{
		try {
			$data = $this->projectService->handleGetIssues($request['logId'], $request['projectId']);
			return response()->json(
				data: [
					'message' => 'data fetched successfully',
					'issues' => $data,
				],
			);
		} catch (\Exception $e) {
			return response()->json(['error' => $e->getMessage()]);
		}
	}

	public function addIssues(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
			return response()->json(['error' => 'You don\'t have permission to add issues']);
		}
		try {
			$this->projectService->handleAddIssues($request);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteIssue($id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
			return response()->json(['error' => 'You don\'t have permission to delete issues']);
		}
		try {
			$this->projectService->handleDeleteIssue($id);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
	//survey
	public function getSurvey(Request $request)
	{
		$data = $this->projectService->handleGetSurvey($request['logId'], $request['projectId']);
		return response()->json(
			data: [
				'message' => 'data fetched successfully',
				'survey' => $data,
			],
		);
	}

	public function updateSurvey(Request $request, Survey $id)
	{
		try {
			$this->projectService->handleEditSurvey($request, $id);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function addSurvey(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
			return response()->json(['error' => 'You don\'t have permission to add survey']);
		}
		try {
			$this->projectService->handleAddSurvey($request);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteSurvey($id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
			return response()->json(['error' => 'You don\'t have permission to delete survey']);
		}
		try {
			$this->projectService->handleDeleteSurvey($id);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
}
