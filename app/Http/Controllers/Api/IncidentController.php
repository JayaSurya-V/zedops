<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\IncidentService;
use App\Services\ProjectService;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;


class IncidentController extends Controller
{
	protected $incidentService;
	protected $projectService;
	public function __construct(IncidentService $incidentService, ProjectService $projectService)
	{
		$this->incidentService = $incidentService;
		$this->projectService = $projectService;
	}


	public function index(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user	();

		if ($user->hasPermissionTo('incident.none')) {
			return response()->json([
				'message' => 'You do not have permission to access this page',
				'status' => false,
			], Response::HTTP_FORBIDDEN);
		}
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];
		try {
			$incidents = $this->incidentService->handleGetAllIncidents($param);

			return response()->json([
				'message' => 'success',
				'status' => true,
				'data' => $incidents,
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			return response()->json([
				'message' => $e->getMessage(),
				'status' => false,
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}
	public function create(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return response()->json([
				'message' => 'You do not have permission to access this page',
				'status' => false,
			], Response::HTTP_FORBIDDEN);
		}
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];
		$project = $this->projectService->handleGetAllProject($param);
		return response()->json([
			'message' => 'success',
			'status' => true,
			'data' => $project,
		], Response::HTTP_OK);
	}

	public function editView(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return response()->json([
				'message' => 'You do not have permission to access this page',
				'status' => false,
			], Response::HTTP_FORBIDDEN);
		}
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];
		$project = $this->projectService->handleGetAllProject($param);
		$incident = $this->incidentService->handleGetIncidentById($id);
		return response()->json([
			'message' => 'success',
			'status' => true,
			'data' => [
				'project' => $project,
				'incident' => $incident,
			],
		], Response::HTTP_OK);
	}

	public function edit(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return response()->json([
				'message' => 'You do not have permission to access this page',
				'status' => false,
			], Response::HTTP_FORBIDDEN);
		}
		try {
			$this->incidentService->handleUpdateIncident($request, $id);
			return response()->json([
				'message' => 'Incident updated successfully',
				'status' => true,
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => $e->getMessage(),
				'status' => false,
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

	public function store(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return response()->json([
				'message' => 'You do not have permission to access this page',
				'status' => false,
			], Response::HTTP_FORBIDDEN);
		}

		try {
			$this->incidentService->handleCreateIncident($request);
			return response()->json([
				'message' => 'Incident created successfully',
				'status' => true,
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => 'Failed to create incident: ' . $e->getMessage(),
				'status' => false,
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

	public function deleteIncident(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return response()->json([
				'message' => 'You do not have permission to access this page',
				'status' => false,
			], Response::HTTP_FORBIDDEN);
		}
		$this->incidentService->handleDeleteIncident($id);
		return response()->json([
			'message' => 'Incident deleted successfully',
			'status' => true,
		], Response::HTTP_OK);
	}
	public function getIncidentByDailyLogId(Request $request, $dailyLogId)
	{
		try {
			$incident = $this->incidentService->handleGetIncidentByDailyLogId($dailyLogId);
			return response()->json([
				'message' => 'success',
				'status' => true,
				'data' => $incident,
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => $e->getMessage(),
				'status' => false,
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}
}
