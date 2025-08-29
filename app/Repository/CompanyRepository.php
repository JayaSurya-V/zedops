<?php

namespace App\Repository;

use App\Models\Branch;
use App\Models\Company;
use App\Models\Contractor;
use App\Models\Employee;
use App\Models\EntityMaterialCategoryPivot;
use App\Models\Vendor;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Exception;
use Illuminate\Support\Facades\Log;

class CompanyRepository
{
	public function createCompany(array $data, $model)
	{
		try {
			return $model::create([
				'email' => $data['email'],
				'name' => $data['name'],
				'subscription_status' => $data['subscription_status'] ?? null,
				'plan_id' => $data['plan_id'] ?? null,
				'phone' => $data['phone'],
				'address' => $data['address'],
				'city' => $data['city'],
				'country_state' => $data['country_state'] ?? null,
				'zip' => $data['zip'] ?? null,
				'website' => $data['website'] ?? null,
				'logo' => $data['logo'] ?? null,
				'header_image' => $data['header_image'] ?? null,
				'industry_type' => $data['industry_type'] ?? null,
				'dynamic_values' => $data['dynamic_values'] ?? null,
			]);
		} catch (Exception $e) {
			Log::error('Failed to create company: ' . $e->getMessage());
		}
	}

	public function fetchCompanyWithOffset($start, $limit, $model)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if (
			$user->hasPermissionTo('directory.own-data') ||
			$user->hasPermissionTo('directory.vendor.own-data') ||
			$user->hasPermissionTo('directory.contractor.own-data')
		) {
			return $model
				::offset($start)
				->limit($limit)
				->where('created_by', Auth::user()->id)
				->orderBy('created_at', 'desc')
				->get();
		}
		return $model::offset($start)->limit($limit)->orderBy('created_at', 'desc')->get();
	}

	public function fetchVendor($start, $limit, $param = null)
	{
		$query = Vendor::query();
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if (
			$user->hasPermissionTo('directory.own-data') ||
			$user->hasPermissionTo('directory.vendor.own-data') ||
			$user->hasPermissionTo('directory.contractor.own-data')
		) {
			return $query
				->offset($start)
				->limit($limit)
				->where('created_by', Auth::user()->id)
				->orderBy('created_at', 'desc')
				->get();
		}
		if (isset($param['search'])) {
			$search = $param['search'];
			return $query->where('name', 'like', '%' . $search . '%')->orWhere('email', 'like', '%' . $search . '%')->orWhere('industry_type', 'like', '%' . $search . '%')->with('entityMaterialCategories')->offset($start)->limit($limit)->orderBy('created_at', 'desc')->get();
		};
		if (isset($param['category'])) {
			return $query->whereHas('entityMaterialCategories', function ($query) use ($param) {
				$query->where('material_category_id', $param['category']);
			})->with('entityMaterialCategories')->offset($start)->limit($limit)->orderBy('created_at', 'desc')->get();
		}
		return $query
        ->with('entityMaterialCategories')
        ->offset($start)
        ->limit($limit)
        ->orderBy('created_at', 'desc')
        ->get();
	}

	public function createEntity(array $data, $model)
	{
		DB::beginTransaction();

		try {
			// Create the base entity
			$entity = $model::create([
				'email' => $data['email'],
				'name' => $data['name'],
				'phone' => $data['phone'],
				'address' => $data['address'],
				'city' => $data['city'] ?? null,
				'country_state' => $data['country_state'] ?? null,
				'zip' => $data['zip'] ?? null,
				'website' => $data['website'] ?? null,
				'industry_type' => $data['industry_type'] ?? null,
				'created_by' => Auth::id(),
				'dynamic_values' => !empty($data['dynamic_values']) ? $data['dynamic_values'] : null,
			]);

			// If the entity is a vendor, handle material categories
			if ($data['type'] === 'vendors') {
				$this->addEntityDeliveredCategories($data['material_category'] ?? [], $entity->id);
			}

			DB::commit();
			return $entity;
		} catch (Exception $e) {
			DB::rollBack();
			Log::error('Failed to create entity: ' . $e->getMessage(), [
				'data' => $data,
				'model' => is_string($model) ? $model : get_class($model),
			]);

			throw new \RuntimeException('Entity creation failed.');
		}
	}

	private function addEntityDeliveredCategories(array $materialCategories, int $entityId): void
	{
		if (!empty($materialCategories)) {
			try {
				EntityMaterialCategoryPivot::insert(
					array_map(function ($categoryId) use ($entityId) {
						return [
							'material_category_id' => $categoryId,
							'entity_id' => $entityId,
							'created_at' => now(),
							'updated_at' => now(),
						];
					}, $materialCategories)
				);
			} catch (Exception $e) {
				Log::error('Failed to insert material categories for entity ID ' . $entityId . ': ' . $e->getMessage());
				throw new \RuntimeException('Material category insertion failed.');
			}
		}
	}

	public function findAndUpdateEntity($data, $model)
	{
		DB::beginTransaction();

		try {
			$entity = $model::findOrFail($data['id']);
			$entity->update([
				'email' => $data['email'],
				'name' => $data['name'],
				'phone' => $data['phone'],
				'address' => $data['address'],
				'city' => $data['city'],
				'country_state' => $data['country_state'],
				'zip' => $data['zip'] ?? null,
				'website' => $data['website'] ?? null,
				'industry_type' => $data['industry_type'] ?? null,
				'dynamic_values' => $data['dynamic_values'] ?? null,
			]);
			$this->updateEntityDeliveredCategories($data['material_category'] ?? [], $data['id']);
			DB::commit();
			return $entity;
		} catch (Exception $e) {
			DB::rollBack();
			Log::error('Failed to update entity: ' . $e->getMessage());
		}
	}

	private function updateEntityDeliveredCategories(array $materialCategories, int $entityId): void
	{
		if (is_array($materialCategories)) {
			try {
				EntityMaterialCategoryPivot::where('entity_id', $entityId)->delete();
				EntityMaterialCategoryPivot::insert(
					array_map(function ($categoryId) use ($entityId) {
						return [
							'material_category_id' => $categoryId,
							'entity_id' => $entityId,
							'created_at' => now(),
							'updated_at' => now(),
						];
					}, $materialCategories)
				);
			} catch (Exception $e) {
				Log::error('Failed to update material categories for entity ID ' . $entityId . ': ' . $e->getMessage());
				throw new \RuntimeException('Material category update failed.');
			}
		}
	}

	public function updateCompany(array $data, $model)
	{
		try {
			$company = $model::findOrFail($data['id']);
			return $company->update([
				'email' => $data['email'],
				'name' => $data['name'],
				'subscription_status' => $data['subscription_status'] ?? 'Inactive',
				'plan_id' => $data['plan_id'] ?? null,
				'phone' => $data['phone'],
				'address' => $data['address'],
				'city' => $data['city'],
				'country_state' => $data['country_state'],
				'zip' => $data['zip'],
				'website' => $data['website'],
				'logo' => $data['logo'] ?? null,
				'header_image' => $data['header_image'] ?? null,
				'industry_type' => $data['industry_type'] ?? null,
				'dynamic_values' => $data['dynamic_values'] ?? null,
			]);
		} catch (Exception $e) {
			Log::error('Failed to update company: ' . $e->getMessage());
		}
	}

	public function archiveData($model, $ids)
	{
		$res = $model::whereIn('id', $ids)->delete();
		if ($res === 0) {
			Log::error('id not found');
		}
		return $res;
	}

	public function forceDeleteData($model, $ids)
	{
		$entity = $model::with('employees')->whereIn('id', $ids)->first();
		$hasLinkedUsers = $entity->employees->contains(function ($employee) {
			return !is_null($employee->user_id);
		});
		if ($hasLinkedUsers) {
			throw new \Exception('Entity contains users. Please revert from the user before deletion.');
		}
		return $entity->forceDelete();
	}

	public function findCompany($id, $employmentType)
	{
		switch ($employmentType) {
			case 'vendor':
				return Vendor::findOrFail($id);
			case 'contractor':
				return Contractor::findOrFail($id);
			case 'internal':
				return Company::findOrFail($id);
			case 'branch':
				return Branch::findOrFail($id);
			default:
				return null;
		}
	}

	public function restoreData($model, $ids)
	{
		$res = $model::onlyTrashed()->whereIn('id', $ids)->restore();
		if ($res === 0) {
			Log::error('id not found');
		}
		return $res;
	}

	public function viewData($model)
	{
		$res = $model::onlyTrashed()->get();
		if ($res->isEmpty()) {
			Log::error('no data found');
		}
		return $res;
	}

	public function deleteData($model, $ids)
	{
		$res = $model::onlyTrashed()->whereIn('id', $ids)->forceDelete();
		if ($res === 0) {
			Log::error('ids not found');
		}
		return $res;
	}

	public function batchInsert($formattedData, $employmentType)
	{
		switch ($employmentType) {
			case 'vendors':
				return DB::table((new Vendor())->getTable())->insert($formattedData);
			case 'contractors':
				return DB::table((new Contractor())->getTable())->insert($formattedData);
		}
	}

	public function getAllContractorCompanyCount()
	{
		$user = Auth::user();
		$query = Contractor::query();
		if ($user->hasPermissionTo('directory.own-data') || $user->hasPermissionTo('directory.contractor.own-data')) {
			$query->where('created_by', $user->id);
		}
		$contractors = $query->select('id', 'name')->withCount('employees')->get();
		$contractorCount = $contractors->count();
		$contractorEmployeeCount = $contractors->sum('employees_count');
		return compact('contractorCount', 'contractorEmployeeCount');
	}

	public function getAllVendorCompanyCount()
	{
		$user = Auth::user();
		$query = Vendor::query();
		if ($user->hasPermissionTo('directory.own-data') || $user->hasPermissionTo('directory.vendor.own-data')) {
			$query->where('created_by', $user->id);
		}
		$vendors = $query->select('id', 'name')->withCount('employees')->get();
		$vendorCount = $vendors->count();
		$vendorEmployeeCount = $vendors->sum('employees_count');
		return compact('vendorCount', 'vendorEmployeeCount');
	}

	public function findVendor($id)
	{
		return Vendor::findOrFail($id);
	}
}
