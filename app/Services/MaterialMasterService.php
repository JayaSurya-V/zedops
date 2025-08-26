<?php

namespace App\Services;

use App\Http\Resources\CategoriesResource;
use App\Repository\MaterialMaster\MaterialCategoryRepository;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class MaterialMasterService
{

	protected $materialCategoryRepository;
	public function __construct(MaterialCategoryRepository $materialCategoryRepository)
	{
		$this->materialCategoryRepository = $materialCategoryRepository;
	}
	public function handleMaterialMasterGetAllCategories($param, $type)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$categories = $this->materialCategoryRepository->getAllCategories($start, $limit, $type);
		return CategoriesResource::collection($categories);
	}

	public function getTotalCategoriesCount($type)
	{
		return $this->materialCategoryRepository->getTotalCategoriesCount($type);
	}

	public function handleMaterialMasterCreateCategory($request, $type)
	{
		$type = $type === 'main' ? 1 : 0;
		$validatedData = $request->validate([
			'parent_id' => $type ? 'nullable' : 'required|exists:material_master_categories,id,is_main_category,1',
			'name' => 'required|string|unique:material_master_categories,name,NULL,id,is_main_category,' . $type,
			'description' => 'required|string',
			'code_prefix' => $type ? 'required|string|unique:material_master_categories,code_prefix,NULL,id,is_main_category,' . $type : 'nullable|string',
			'starting_serial_no' => $type ? 'required|numeric' : 'nullable|numeric',
		], [
			'parent_id.exists' => 'Main category not exists',
			'parent_id.required' => 'Main category is required',
			'code_prefix.unique' => 'Code prefix already exists',
		]);
		$userId = Auth::id();
		$data = [
			'id' => random_int(1000, 9999),
			'name' => $validatedData['name'],
			'description' => $validatedData['description'],
			'is_main_category' => $type,
			'parent_id' => !$type ? $validatedData['parent_id'] : null,
			'code_prefix' => $type ? $validatedData['code_prefix'] : null,
			'starting_serial_no' => $type ? $validatedData['starting_serial_no'] : null,
			'created_by' => $userId ?? null,
			'updated_by' => $userId ?? null,
		];
		return $this->materialCategoryRepository->createCategory($data);
	}

	public function handleMaterialMasterViewCategory($id)
	{
		$data = $this->materialCategoryRepository->getCategoryById($id);
		if (!$data) {
			throw new \Exception('Category not found');
		}
		$data->created_at = Carbon::parse($data->created_at)->format('M j, Y h:i A');
		$data->updated_at = Carbon::parse($data->updated_at)->format('M j, Y h:i A');
		return $data;
	}

	public function handleMaterialMasterUpdateCategory($request, $id, $type)
	{
		$type = $type === 'main' ? 1 : 0;
		$validatedData = $request->validate([
			'name' => 'nullable|string|unique:material_master_categories,name,' . $id . ',id,is_main_category,' . $type,
			'description' => 'nullable|string',
			'code_prefix' => $type ? 'nullable|string|unique:material_master_categories,code_prefix,' . $id . ',id,is_main_category,' . $type : 'nullable|string',
			'starting_serial_no' => 'nullable|numeric',
		]);
		$userId = Auth::id();
		$validatedData['updated_by'] = $userId;
		if (isset($validatedData['code_prefix'])) {
			$validatedData['code_prefix'] = $type ? $validatedData['code_prefix'] : null;
		}
		if (isset($validatedData['starting_serial_no'])) {
			$validatedData['starting_serial_no'] = $type ? $validatedData['starting_serial_no'] : null;
		}


		return $this->materialCategoryRepository->updateCategory($id, $validatedData, $type);
	}

	public function handleMaterialMasterDeleteCategory($id)
	{
		$category = $this->materialCategoryRepository->getCategoryById($id);
		if (!$category) {
			throw new \Exception('Category not found');
		}
		return $category->delete();
	}

	public function handleMaterialMasterGetAllMaterials($request = null)
	{
		$filterType = $request ? $request->all() : null;
		return $this->materialCategoryRepository->getAllMaterials($filterType);
	}

	protected function validateSubCategoryHierarchy(array $data): void
	{
		if (!isset($data['main_category_id'], $data['sub_category_id'])) {
			Log::info("no category selected");
			return;
		}

		$subCategory = $this->materialCategoryRepository->getCategoryById($data['sub_category_id']);

		if ($subCategory->parent_id && $subCategory->parent_id === $data['main_category_id']) {
			Log::info("already assigned category");
			return;
		}

		if (!$subCategory->parent_id) {
			Log::info("sub category updated");
			$subCategory->parent_id = $data['main_category_id'];
			$subCategory->save();
		}
	}

	public function handleMaterialMasterCreateMaterial($request)
	{
		$validatedData = $request->validate([
			'item_code' => 'required|string|unique:master_materials,item_code',
			'main_category_id' => 'required|exists:material_master_categories,id',
			'sub_category_id' => 'required|exists:material_master_categories,id',
			'item_type' => 'nullable|string',
			'name' => 'nullable|string',
			'brand_id' => 'nullable|exists:material_brands,id',
			'model' => 'nullable|string',
			'uom_id' => 'nullable|exists:units,id',
			'description' => 'nullable|string',
			'inventory_account_id' => 'nullable',
			'opening_stock_qty' => 'nullable|numeric',
			'unit_price' => 'nullable|numeric',
			'currency_id' => 'nullable|exists:currencies,id',
			'dimension_length' => 'nullable|numeric',
			'dimension_width' => 'nullable|numeric',
			'dimension_height' => 'nullable|numeric',
			'dimension_unit' => 'nullable|string',
			'weight' => 'nullable|numeric',
			'weight_unit' => 'nullable|string',
			'color' => 'nullable|string',
			'size' => 'nullable|numeric',
			'size_unit' => 'nullable|string',
			'packaging_details' => 'nullable|string',
			'specification_desc' => 'nullable|string',
			'country' => 'nullable|string',
			'storage_details' => 'nullable|string',
		]);
		$userId = Auth::id();
		$validatedData['id'] = random_int(1000, 9999);
		$validatedData['created_by'] = $userId;
		$validatedData['updated_by'] = $userId;
		$this->validateSubCategoryHierarchy($validatedData);
		return $this->materialCategoryRepository->createMaterial($validatedData);
	}

	public function handleMaterialMasterViewMaterial($id)
	{

		$data = $this->materialCategoryRepository->getMaterialById($id);
		if (!$data) {
			throw new \Exception('Material not found');
		}
		$data->created_at = Carbon::parse($data->created_at)->format('M j, Y h:i A');
		$data->updated_at = Carbon::parse($data->updated_at)->format('M j, Y h:i A');
		return $data;
	}

	public function handleMaterialMasterUpdateMaterial($request, $id)
	{
		$validatedData = $request->validate([
			'item_code' => 'nullable|string|unique:master_materials,item_code,NULL,id,id,' . $id,
			'main_category_id' => 'nullable|exists:material_master_categories,id',
			'sub_category_id' => 'nullable|exists:material_master_categories,id',
			'item_type' => 'nullable|string',
			'name' => 'nullable|string',
			'brand_id' => 'nullable|exists:material_brands,id',
			'model' => 'nullable|string',
			'uom_id' => 'nullable|exists:units,id',
			'description' => 'nullable|string',
			'inventory_account_id' => 'nullable',
			'opening_stock_qty' => 'nullable|numeric',
			'unit_price' => 'nullable|numeric',
			'currency_id' => 'nullable|exists:currencies,id',
			'dimension_length' => 'nullable|numeric',
			'dimension_width' => 'nullable|numeric',
			'dimension_height' => 'nullable|numeric',
			'dimension_unit' => 'nullable|string',
			'weight' => 'nullable|numeric',
			'weight_unit' => 'nullable|string',
			'color' => 'nullable|string',
			'size' => 'nullable|string',
			'size_unit' => 'nullable|string',
			'packaging_details' => 'nullable|string',
			'specification_desc' => 'nullable|string',
			'country' => 'nullable|string',
			'storage_details' => 'nullable|string',
		]);
		return $this->materialCategoryRepository->updateMaterial($id, $validatedData);
	}

	public function handleMaterialMasterDeleteMaterial($id)
	{
		$material = $this->materialCategoryRepository->getMaterialById($id);
		if (!$material) {
			throw new \Exception('Material not found');
		}
		return $material->delete();
	}
	public function handleMaterialMasterGetAllBrand()
	{
		return $this->materialCategoryRepository->getAllBrand();
	}
	public function handleMaterialMasterStoreBrand($request)
	{
		$validatedData = $request->validate([
			'name' => 'required|string|unique:material_brands,name',
			'description' => 'nullable|string',
		]);
		return $this->materialCategoryRepository->storeBrand($validatedData);
	}
	public function handleMaterialMasterDestroyBrand($id)
	{
		$brand = $this->materialCategoryRepository->getBrandById($id);
		if (!$brand) {
			throw new \Exception('Brand not found');
		}
		return $brand->delete();
	}
}
