<?php

namespace App\Repository;

use App\Models\DynamicForm;
use App\Models\ProjectSurvey;
use Illuminate\Support\Facades\Auth;

class DynamicFormRepository
{
	public function addForm($data)
	{
		return DynamicForm::updateOrCreate(['module_name' => $data['module_name']], $data);
	}

	public function updateForm($id, $data)
	{
		return DynamicForm::find($id)->update($data);
	}
	public function addSurveyForm($data)
	{
		return DynamicForm::create($data);
	}
	public function getModules()
	{
		return DynamicForm::all();
	}
	public function getFormFields($moduleName)
	{
		$data = DynamicForm::where('module_name', $moduleName)->first();
		return $data;
	}

	public function getSurveyPivotFormId($projectId)
	{
		return ProjectSurvey::where('project_id', $projectId)->first();
	}

	public function getAllFormFields($moduleName, $start, $limit)
	{
		$user = Auth::user();
		$data = DynamicForm::where('module_name', $moduleName)
			->with(['projectSurvey', 'inspectionTemplateProject', 'creator:id,name', 'updater:id,name'])
			->skip($start)
			->take($limit)
			->orderBy('created_at', 'desc');

		if ($user->hasPermissionTo('inspection_template.own-data') || $user->hasPermissionTo('survey_template.own-data')) {
			$data->where('created_by', $user->id);
		}

		return $data->get();
	}

	public function getFormFieldsById($moduleName, $id)
	{
		$data = DynamicForm::with(['creator', 'updater'])
			->where('module_name', $moduleName)
			->where('id', $id)
			->first();
		return $data;
	}
	public function deleteFormFieldsById($moduleName, $id)
	{
		return DynamicForm::where('module_name', $moduleName)->where('id', $id)->delete();
	}

	public function assignTemplateToProjects($data)
	{
		$projectIds = $data['selectedProject'];
		if (count($projectIds) === 0) {
			ProjectSurvey::where('dynamic_forms_id', $data['selectedTemplateId'])->delete();
		} else {
			ProjectSurvey::where('dynamic_forms_id', $data['selectedTemplateId'])
				->whereNotIn('project_id', $projectIds)
				->delete();
			$existingProjects = ProjectSurvey::where('dynamic_forms_id', $data['selectedTemplateId'])
				->pluck('project_id')
				->toArray();
			$projectIdsToAdd = array_diff($projectIds, $existingProjects);
			$projectIdsToRemove = array_diff($existingProjects, $projectIds);
			$rows = [];
			foreach ($projectIdsToAdd as $projectId) {
				$rows[] = [
					'project_id' => $projectId,
					'dynamic_forms_id' => $data['selectedTemplateId'],
					'created_by' => $data['created_by'],
					'created_at' => now(),
					'updated_at' => now(),
				];
			}
			foreach ($projectIdsToRemove as $projectId) {
				ProjectSurvey::where('dynamic_forms_id', $data['selectedTemplateId'])
					->where('project_id', $projectId)
					->delete();
			}
			ProjectSurvey::insert($rows);
		}
	}

	public function getAssignedProjects()
	{
		return ProjectSurvey::select('project_id', 'id', 'dynamic_forms_id')->get();
	}
}
