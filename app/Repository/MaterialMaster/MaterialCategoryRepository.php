<?php

namespace App\Repository\MaterialMaster;

use App\Models\MasterMaterial;
use App\Models\MaterialBrand;
use App\Models\MaterialMasterCategory;
use Illuminate\Support\Facades\Log;

class MaterialCategoryRepository
{
	/**
	 * @param string $type
	 * @return \Illuminate\Database\Eloquent\Collection|\App\Models\MaterialMasterCategory[]
	 */
	public function getAllCategories($start, $limit, string $type): \Illuminate\Database\Eloquent\Collection
	{
		$query = MaterialMasterCategory::query();
		if ($type === 'main') {
			$query->with('children')->where('is_main_category', true);
		} elseif ($type === 'sub') {
			$query->where('is_main_category', false);
		}

		if ($limit > 0) {
			$query->offset($start)->limit($limit);
		}

		return $query->orderBy('created_at', 'desc')->get();
	}

	public function getTotalCategoriesCount(string $type)
	{
		$query = MaterialMasterCategory::query();
		if ($type === 'main') {
			$query->where('is_main_category', true);
		} elseif ($type === 'sub') {
			$query->where('is_main_category', false);
		}
		return $query->count();
	}

	public function createCategory($data)
	{
		return MaterialMasterCategory::create($data);
	}

	public function getCategoryById($id)
	{
		return MaterialMasterCategory::find($id);
	}

	public function updateCategory($id, $data, $type)
	{
		$updatedCategory = MaterialMasterCategory::where('id', $id)->where('is_main_category', $type)->first();
		if (!$updatedCategory) {
			throw new \Exception('Category not found');
		}
		return $updatedCategory->update($data);
	}

	public function getAllMaterials($filterType)
	{
		$query = MasterMaterial::query();

		$this->applyFilters($query, $filterType);
		$this->applySearch($query, $filterType);

		return $query->orderBy('created_at', 'desc')->with('brand', 'uom', 'currency', 'mainCategory', 'subCategory')->get();
	}

	private function applyFilters($query, $filterType)
	{
		if (!empty($filterType['main_category'])) {
			$query->where('main_category_id', $filterType['main_category']);
		}
		if (!empty($filterType['sub_category'])) {
			$query->where('sub_category_id', $filterType['sub_category']);
		}
		if (!empty($filterType['brand'])) {
			$query->where('brand_id', $filterType['brand']);
		}
		if (!empty($filterType['item_type'])) {
			$query->where('item_type', $filterType['item_type']);
		}
	}

	private function applySearch($query, $filterType)
	{
		if (!empty($filterType['search'])) {
			$search = $filterType['search'];
			$query->where(function ($q) use ($search) {
				$q->where('name', 'like', '%' . $search . '%')
					->orWhere('item_code', 'like', '%' . $search . '%')
					->orWhere('description', 'like', '%' . $search . '%')
					->orWhere('model', 'like', '%' . $search . '%')
					->orWhere('color', 'like', '%' . $search . '%')
					->orWhere('size', 'like', '%' . $search . '%')
					->orWhere('specification_desc', 'like', '%' . $search . '%')
					->orWhere('country', 'like', '%' . $search . '%')
					->orWhereHas('brand', function ($q) use ($search) {
						$q->where('name', 'like', '%' . $search . '%');
					})
					->orWhereHas('uom', function ($q) use ($search) {
						$q->where('name', 'like', '%' . $search . '%');
					})
					->orWhereHas('currency', function ($q) use ($search) {
						$q->where('name', 'like', '%' . $search . '%');
					});
			});
		}
	}

	public function createMaterial($data)
	{
		return MasterMaterial::create($data);
	}

	public function getMaterialById($id)
	{
		return MasterMaterial::with('brand', 'uom', 'currency')->find($id);
	}

	public function updateMaterial($id, $data)
	{
		$updatedMaterial = $this->getMaterialById($id);
		if (!$updatedMaterial) {
			throw new \Exception('Material not found');
		}
		return $updatedMaterial->update($data);
	}
	public function getAllBrand()
	{
		return MaterialBrand::all();
	}
	public function storeBrand($data)
	{
		return MaterialBrand::create($data);
	}
	public function getBrandById($id)
	{
		return MaterialBrand::find($id);
	}
}
