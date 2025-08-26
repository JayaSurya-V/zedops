<?php

namespace App\Http\Controllers;

use App\Services\ProjectService;
use App\Services\InspectionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class InspectionController extends Controller
{
	private $projectService;
	private $inspectionService;

	public function __construct(ProjectService $projectService, InspectionService $inspectionService)
	{
		$this->projectService = $projectService;
		$this->inspectionService = $inspectionService;
	}

	public function index(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return redirect()->route('404');
		}
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];

		$inspection = $this->inspectionService->handleGetAllInspection($param);
		return Inertia::render('ProjectManagement/Inspections/InspectionDashboardPage', [
			'inspections' => $inspection,
		]);
	}

	public function create(Request $request, $formId)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return redirect()->route('404');
		}
		$formFields = $this->inspectionService->handleGetInspectionFormTemplate($formId, $request->project_id);
		return Inertia::render('ProjectManagement/Inspections/CreateEditInspectionPage', [
			'formFields' => $formFields,
		]);
	}

	public function storeInspection(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return redirect()->route('404');
		}
		try {
			$this->inspectionService->handleStoreInspection($request);
			return redirect()->back()->with('success', 'Inspection created successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function editInspection(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return redirect()->route('404');
		}
		try {
			$inspection = $this->inspectionService->handleGetInspection($id);
			return Inertia::render('ProjectManagement/Inspections/CreateEditInspectionPage', [
				'formFields' => $inspection,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()
				->route('inspections')
				->withErrors('Failed to edit inspection: ' . $e->getMessage());
		}
	}

	public function updateInspection(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return redirect()->route('404');
		}
		$this->inspectionService->handleUpdateInspection($request, $id);
		return redirect()->back();
	}

	public function getInspectionByDailyLogId(Request $request, $dailyLogId)
	{
		try {
			$inspection = $this->inspectionService->handleGetInspectionByDailyLogId($dailyLogId);
			return response()->json([
				'inspections' => $inspection,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'error' => $e->getMessage(),
			]);
		}
	}

	public function deleteInspection(Request $request, $id)
	{
		try {
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return redirect()->route('404');
		}
		$this->inspectionService->handleDeleteInspection($id);
		return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function inspectionTemplate(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection_template.none')) {
			return redirect()->route('404');
		}
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];
		$inspectionRes = $this->inspectionService->handleGetAllInspectionTemplate($param);
		return Inertia::render('Settings/InspectionTemplate/InspectionTemplatePage', $inspectionRes);
	}
	public function createInspectionTemplate()
	{
		return Inertia::render('Settings/InspectionTemplate/CreateEditInspectionTemplatePage');
	}
	public function editInspectionTemplate($id)
	{
		$existingInspectionTemplate = $this->inspectionService->handleGetInspectionTemplate($id);
		return Inertia::render('Settings/InspectionTemplate/CreateEditInspectionTemplatePage', [
			'existingInspectionTemplate' => $existingInspectionTemplate,
		]);
	}
	public function updateInspectionTemplate(Request $request, $id)
	{
		try {
			$this->inspectionService->handleUpdateInspectionTemplate($request, $id);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteInspectionTemplate($id)
	{
		try {
			$this->inspectionService->handleDeleteInspectionTemplate($id);
			return redirect()->back()->with('success', 'Inspection template deleted successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function  enableInspectionTemplate(Request $request, $id)
	{
		try {
			$this->inspectionService->handleEnableInspectionTemplate($request, $id);
			return redirect()->back()->with('success', 'Inspection template enabled successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function storeInspectionTemplate(Request $request)
	{
		try {
			$this->inspectionService->handleStoreInspectionTemplate($request);
			return redirect()->back()->with('success', 'Inspection template created successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function assignProject(Request $request)
	{
		try {
			$this->inspectionService->handleAssignProject($request);
			return redirect()->back()->with('success', 'Inspection template created successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function projectInspectionTemplate($projectId)
	{
		try {
			$allInspectionTemplate = $this->inspectionService->handleGetProjectInspectionTemplate($projectId);
			return response()->json([
				'status' => true,
				'all_inspection_template' => $allInspectionTemplate,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}
}
