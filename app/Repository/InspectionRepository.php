<?php

namespace App\Repository;

use App\Models\Inspection;
use App\Models\InspectionTemplateProject;
use Illuminate\Support\Facades\Auth;
use App\Repository\DynamicFormRepository;

class InspectionRepository
{
	protected $dynamicFormRepository;
	public function __construct(DynamicFormRepository $dynamicFormRepository)
	{
		$this->dynamicFormRepository = $dynamicFormRepository;
	}
	public function getAllInspections($start, $limit, $projectId = null)
	{
		$user = Auth::user();
		$query = Inspection::with('project', 'creator', 'updater')
			->offset($start)
			->limit($limit)->orderBy('created_at', 'desc');
		if ($projectId) {
			$query->where('project_id', $projectId);
		}

		if ($user->hasPermissionTo('inspection.own-data')) {
			return $query->where('created_by', $user->id)->get();
		}
		return $query->get();
	}

	public function storeInspection($validatedData)
	{
		$userId = Auth::id();

		$inspection = new Inspection();
		$inspection->name = $validatedData['name'];
		$inspection->description = $validatedData['description'];
		$inspection->inspection_type = $validatedData['inspection_type'];
		$inspection->project_id = $validatedData['project_id'];
		$inspection->dynamic_form_id = $validatedData['dynamic_form_id'];
		$inspection->dynamic_data = isset($validatedData['dynamic_data'])
			? json_encode($validatedData['dynamic_data'])
			: null;
		$inspection->attachments = null;
		$inspection->signature = $validatedData['signature'];
		$inspection->created_by = $userId;
		$inspection->updated_by = $userId;
		$inspection->save();

		return $inspection;
	}

	private function generateNextInspectionId()
	{
		// Get the last inspection record to determine the next ID
		$lastInspection = Inspection::orderBy('id', 'desc')->first();
		if ($lastInspection) {
			// Extract the numeric part of the last inspection ID
			$lastId = (int) substr($lastInspection->id, 4);
			$nextId = $lastId + 1;
			return 'INC-' . str_pad($nextId, 3, '0', STR_PAD_LEFT); // Format as INC-001, INC-002, etc.
		}
		return 'INC-001'; // Start from INC-001 if no records exist
	}

	public function getInspectionById($id)
	{
		return Inspection::with('creator', 'updater')->find($id);
	}

	public function updateInspection($validatedData, $id)
	{
		$userId = Auth::id();
		$inspection = Inspection::find($id);
		$inspection->dynamic_data = isset($validatedData['dynamic_data'])
			? json_encode($validatedData['dynamic_data'])
			: null;
		$inspection->signature = $validatedData['signature'];
		$inspection->updated_by = $userId;
		$inspection->save();

		return $inspection; // Optionally return the updated inspection
	}

	public function getInspectionByDailyLogDate($arrivalDate, $projectId = null)
	{
		$query = Inspection::whereDate('created_at', '=', date('Y-m-d', strtotime($arrivalDate)))
			->orderBy('created_at', 'desc');
		if ($projectId) {
			$query->where('project_id', $projectId);
		}
		return $query->get();
	}

	public function findInspection($id)
	{
		return Inspection::findOrFail($id);
	}

	public function storeInspectionTemplate($validatedData)
	{
		$userId = Auth::id();

		$dynamicForm = [
			'module_name' => 'inspection_form_template',
			'name' => $validatedData['title'],
			'description' => $validatedData['description'],
			'type' => $validatedData['type'],
			'attachments' => $validatedData['attachments'],
			'form_fields' => json_encode($validatedData['items']),
			'created_by' => $userId,
			'updated_by' => $userId,
			'created_at' => now(),
			'updated_at' => now(),
		];
		$dynamicForm = $this->dynamicFormRepository->addSurveyForm($dynamicForm);

		return $dynamicForm;
	}

	public function assignProject($validatedData)
	{
		$projectIds = $validatedData['selectedProject'];
		if (count($projectIds) === 0) {
			InspectionTemplateProject::where('dynamic_form_id', $validatedData['selectedTemplateId'])->delete();
		} else {
			$existingProjects = InspectionTemplateProject::where(
				'dynamic_form_id',
				$validatedData['selectedTemplateId'],
			)
				->pluck('project_id')
				->toArray();
			$projectIdsToAdd = array_diff($projectIds, $existingProjects);
			$projectIdsToRemove = array_diff($existingProjects, $projectIds);
			$rows = [];
			foreach ($projectIdsToAdd as $projectId) {
				$rows[] = [
					'project_id' => $projectId,
					'dynamic_form_id' => $validatedData['selectedTemplateId'],
					'created_by' => $validatedData['created_by'],
					'updated_by' => $validatedData['created_by'],
				];
			}
			foreach ($projectIdsToRemove as $projectId) {
				InspectionTemplateProject::where('dynamic_form_id', $validatedData['selectedTemplateId'])
					->where('project_id', $projectId)
					->delete();
			}
			InspectionTemplateProject::insert($rows);
		}
	}

	public function getProjectInspectionTemplate($projectId)
	{
		return InspectionTemplateProject::with('inspectionTemplate')->where('project_id', $projectId)->get();
	}
}
