<?php

namespace App\Http\Controllers;

use App\Models\Incident;
use App\Services\ProjectService;
use App\Services\IncidentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class IncidentController extends Controller
{
	protected $projectService;
	protected $incidentService;
	public function __construct(ProjectService $projectService, IncidentService $incidentService)
	{
		$this->projectService = $projectService;
		$this->incidentService = $incidentService;
	}

	public function index(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return redirect()->route('404');
		}
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];
		$incidents = $this->incidentService->handleGetAllIncidents($param);
		return Inertia::render('ProjectManagement/Incidents/IncidentDashboardPage', [
			'incidents' => $incidents,
		]);
	}

	public function create(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return redirect()->route('404');
		}
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];
		$project = $this->projectService->handleGetAllProject($param);
		return Inertia::render('ProjectManagement/Incidents/CreateEditIncidentPage', [
			'project' => $project,
		]);
	}

	public function getIncidentByDailyLogId(Request $request, $dailyLogId)
	{
		try {
			$incident = $this->incidentService->handleGetIncidentByDailyLogId($dailyLogId);
			return response()->json([
				'incidents' => $incident,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'error' => $e->getMessage(),
			]);
		}
	}

	public function editView(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return redirect()->route('404');
		}
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];
		$project = $this->projectService->handleGetAllProject($param);
		$incident = $this->incidentService->handleGetIncidentById($id);
		return Inertia::render('ProjectManagement/Incidents/CreateEditIncidentPage', [
			'project' => $project,
			'incident' => $incident,
		]);
	}

	public function edit(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return redirect()->route('404');
		}
		try {
			$this->incidentService->handleUpdateIncident($request, $id);
			return redirect()->back()->with('success', 'Incident updated successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function store(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return redirect()->route('404');
		}

		try {
			$this->incidentService->handleCreateIncident($request);
			return redirect()->back()->with('success', 'Incident created successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()
				->back()
				->withErrors('Failed to create incident: ' . $e->getMessage());
		}
	}

	public function deleteIncident(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('incident.none')) {
			return redirect()->route('404');
		}
		$this->incidentService->handleDeleteIncident($id);
		return redirect()->back();
	}
}
