<?php

namespace App\Services;

use App\Repository\MaterialRepository;

class MaterialService
{
	protected $materialRepository;
	public function __construct(MaterialRepository $materialRepository)
	{
		$this->materialRepository = $materialRepository;
	}

	public function generateCode($prefix)
	{
		return $prefix . '-' . rand(1000, 9999);
	}


	public function handleGetMaterialSettings()
	{
		return $this->materialRepository->getAllMaterials();
	}

	public function handleStoreMaterialSettings($request)
	{
		$validated = $request->validate([
			'name' => 'required|string|max:255|unique:materials',
			'description' => 'nullable|string|max:255',
			'material_categories' => 'required|array',
		], [
			'material_categories.required' => 'Material category is required',
		]);
		$materialData = [
			'name' => $validated['name'],
			'description' => $validated['description'],
			'code' => $this->generateCode('M'),
		];

		return $this->materialRepository->addMaterial($materialData, $validated['material_categories']);
	}

	public function handleUpdateMaterialSettings($request)
	{
		$validated = $request->validate([
			'id' => 'required|exists:materials,id',
			'name' => 'required|string|max:255|unique:materials,name,' . $request->id,
			'description' => 'nullable|string|max:255',
			'material_categories' => 'required|array',
		], [
			'material_categories.required' => 'Material category is required',
		]);

		return $this->materialRepository->updateMaterial($validated['id'], $validated, $validated['material_categories']);
	}

	public function handleDeleteMaterialSettings($id)
	{
		$validated = $id->validate([
			'id' => 'required|exists:materials,id',
		]);
		return $this->materialRepository->deleteMaterial($validated['id']);
	}

	public function handleGetMaterialCategory()
	{
		return $this->materialRepository->getAllMaterialCategories();
	}

	public function handleStoreMaterialCategory($request)
	{
		$validated = $request->validate([
			'name' => 'required|string|max:255|unique:material_categories',
		]);

		$code = $this->generateCode('MC');

		return $this->materialRepository->addMaterialCategory([
			'name' => $validated['name'],
			'code' => $code,
		]);
	}

	public function handleDeleteMaterialCategory($id)
	{
		return $this->materialRepository->deleteMaterialCategory($id);
	}
}
