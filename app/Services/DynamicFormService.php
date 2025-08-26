<?php

namespace App\Services;

use App\Repository\DynamicFormRepository;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class DynamicFormService
{
	protected $dynamicFormRepository;

	public function __construct(DynamicFormRepository $dynamicFormRepository)
	{
		$this->dynamicFormRepository = $dynamicFormRepository;
	}
	public function handleCreate($data)
	{
		$validate = $data->validate([
			'module_name' => 'required',
			'form_fields' => 'required',
			'name' => 'nullable',
			'description' => 'nullable',
		]);
		$validate['created_by'] = Auth::user()->id;
		if ($validate['module_name'] === 'daily_log_survey_form') {
			return $this->dynamicFormRepository->addSurveyForm($validate);
		}
		return $this->dynamicFormRepository->addForm($validate);
	}

	public function handleUpdate($data)
	{
		$validate = $data->validate([
			'module_name' => 'required',
			'form_fields' => 'required',
			'name' => 'nullable',
			'description' => 'nullable',
			'id' => 'required',
		]);
		return $this->dynamicFormRepository->updateForm($validate['id'], $validate);
	}

	public function handleGetFormFields($moduleName, $id = null)
	{
		if ($id) {
			return $this->dynamicFormRepository->getFormFieldsById($moduleName, $id);
		}
		return $this->dynamicFormRepository->getFormFields($moduleName);
	}
	public function handleGetFormFieldsById($moduleName, $projectId)
	{
		if (!$projectId) {
			return $this->dynamicFormRepository->getFormFields($moduleName);
		}
		$surveyPivot = $this->dynamicFormRepository->getSurveyPivotFormId($projectId);
		return $this->handleGetFormFields($moduleName, $surveyPivot->dynamic_forms_id);
	}

	public function handleCreateSurvey($data)
	{
		$validate = $data->validate([
			'module_name' => 'required',
			'form_fields' => 'required',
		]);
		$validate['created_by'] = Auth::user()->id;
		return $this->dynamicFormRepository->addSurveyForm($validate);
	}

	public function handleAssignSurveyTemplate($request)
	{
		$validated = $request->validate([
			'selectedProject' => 'nullable|array',
			'selectedTemplateId' => 'required|exists:dynamic_forms,id',
		]);
		$validated['created_by'] = Auth::id();

		return $this->dynamicFormRepository->assignTemplateToProjects($validated);
	}

	public function handleGetAssignedProjects()
	{
		// $validated = $request->validate([
		// 	'selectedTemplateId' => 'required|exists:dynamic_forms,id',
		// ]);
		return $this->dynamicFormRepository->getAssignedProjects();
	}
}
