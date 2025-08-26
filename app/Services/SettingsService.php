<?php

namespace App\Services;

use App\Repository\DynamicFormRepository;
use App\Repository\UnitRepository;
use App\Repository\MaterialRepository;
use App\Repository\EquipmentRepository;
use App\Repository\ProjectRepository;

class SettingsService
{
	protected $dynamicFormRepository;
	protected $unitRepository;
	protected $materialRepository;
	protected $equipmentRepository;
	protected $projectRepository;
	public function __construct(
		DynamicFormRepository $dynamicFormRepository,
		UnitRepository $unitRepository,
		MaterialRepository $materialRepository,
		EquipmentRepository $equipmentRepository,
		ProjectRepository $projectRepository,
	) {
		$this->dynamicFormRepository = $dynamicFormRepository;
		$this->unitRepository = $unitRepository;
		$this->materialRepository = $materialRepository;
		$this->equipmentRepository = $equipmentRepository;
		$this->projectRepository = $projectRepository;
	}

	public function handleDirectorySettings()
	{
		$modules = $this->dynamicFormRepository->getModules();
		$groupedModules = $modules->groupBy('module_name')->map(function ($group) {
			return $group->first();
		});
		return $groupedModules;
	}

	public function handleProjectManagementSettings()
	{
		$modules = $this->dynamicFormRepository->getFormFields('project_form');
		return $modules;
	}
	public function handleDailyLogSettings($param)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$projectCount = $this->projectRepository->findAllProjectsCount();
		$modules = $this->dynamicFormRepository->getAllFormFields('daily_log_survey_form', $start, $limit);
		return ['surveyModule' => $modules, 'projectCount' => $projectCount];
	}
	public function handleGetSurveyTemplate($id)
	{
		return $this->dynamicFormRepository->getFormFieldsById('daily_log_survey_form', $id);
	}
	public function handleDeleteSurveyTemplate($id)
	{
		return $this->dynamicFormRepository->deleteFormFieldsById('daily_log_survey_form', $id);
	}

	public function handleGetUomSettings()
	{
		return $this->unitRepository->getAllUnits();
	}

	public function handleStoreUomSettings($data)
	{
		$validated = $data->validate([
			'name' => 'required|string|max:255|unique:units',
			'abbreviation' => 'required|string|max:255|unique:units',
		]);

		return $this->unitRepository->storeUnit($validated);
	}

	public function handleUpdateUomSettings($data)
	{
		$validated = $data->validate([
			'id' => 'required|exists:units,id',
			'name' => 'required|string|max:255|unique:units,name,' . $data->id,
			'abbreviation' => 'required|string|max:255|unique:units,abbreviation,' . $data->id,
		]);
		return $this->unitRepository->updateUnit($validated['id'], $validated);
	}

	public function handleDeleteUomSettings($data)
	{
		$validated = $data->validate([
			'id' => 'required|exists:units,id',
		]);
		return $this->unitRepository->deleteUnit($validated['id']);
	}



	public function handleGetEquipmentSettings()
	{
		return $this->equipmentRepository->getEquipments();
	}

	public function handleStoreEquipmentSettings($request)
	{
		$validated = $request->validate([
			'name' => 'required|string|max:255|unique:equipments',
			'description' => 'nullable|string|max:255',
		]);

		return $this->equipmentRepository->storeEquipment($validated);
	}

	public function handleUpdateEquipmentSettings($request)
	{
		$validated = $request->validate([
			'id' => 'required|exists:equipments,id',
			'name' => 'required|string|max:255|unique:equipments,name,' . $request->id,
			'description' => 'nullable|string|max:255',
		]);

		return $this->equipmentRepository->updateEquipment($validated['id'], $validated);
	}

	public function handleDeleteEquipmentSettings($id)
	{
		$validated = $id->validate([
			'id' => 'required|exists:equipments,id',
		]);
		return $this->equipmentRepository->deleteEquipment($validated['id']);
	}
}
