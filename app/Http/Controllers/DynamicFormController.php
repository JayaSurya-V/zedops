<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\DynamicFormService;
use App\Services\ProjectService;

class DynamicFormController extends Controller
{
	protected $dynamicFormService;
	protected $projectService;

	public function __construct(DynamicFormService $dynamicFormService, ProjectService $projectService)
	{
		$this->dynamicFormService = $dynamicFormService;
		$this->projectService = $projectService;
	}

	public function create(Request $request)
	{
		$this->dynamicFormService->handleCreate($request);
		return redirect()->back();
	}

	public function update(Request $request)
	{
		$this->dynamicFormService->handleUpdate($request);
		return redirect()->back();
	}

	public function getFormFields($moduleName, Request $request)
	{
		try {
			$id = $request->project_id ?? null;

			$formFields = $this->dynamicFormService->handleGetFormFieldsById($moduleName, $id);
			return response()->json($formFields);
		} catch (\Exception $e) {
			return response()->json([
				'success' => false,
				'error' => $e->getMessage(),
			]);
		}
	}

	public function assignSurveyTemplate(Request $request)
	{
		$this->dynamicFormService->handleAssignSurveyTemplate($request);
		return redirect()->back();
	}

	public function getAssignedProjects(Request $request)
	{
		try {
			$param = $request['limit'] ? $request : ['limit' => '0-10'];
			$project = $this->projectService->handleGetAllProject($param);
			$assignedProjects = $this->dynamicFormService->handleGetAssignedProjects();
			return response()->json([
				'success' => true,
				'projects' => $project,
				'assignedProjects' => $assignedProjects,
			]);
		} catch (\Exception $e) {
			return response()->json([
				'success' => false,
				'error' => $e->getMessage(),
			]);
		}
	}
}
