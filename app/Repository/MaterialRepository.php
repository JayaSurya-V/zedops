<?php

namespace App\Repository;

use App\Models\DeliveredMaterial;
use App\Models\DeliveredMaterialItem;
use App\Models\Material;
use App\Models\MaterialCategory;
use App\Models\UsedMaterial;
use App\Models\MaterialNote;
use App\Models\IssuesAndConcern;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MaterialRepository
{
	public function getAllMaterials()
	{
		return Material::with('materialCategories')->get();
	}

	public function deleteMaterial($id)
	{
		return Material::where('id', $id)->delete();
	}

	public function addNotes($data)
	{
		return MaterialNote::updateOrCreate(
			['daily_log_id' => $data['daily_log_id'], 'project_id' => $data['project_id']],
			$data,
		);
	}

	public function addMaterial($data, $materialCategory)
	{
		try {
			return DB::transaction(function () use ($data, $materialCategory) {
				$material = Material::create($data);

				if (!empty($materialCategory)) {
					$material->materialCategories()->attach($materialCategory);
				}

				return $material;
			});
		} catch (\Exception $e) {
			Log::error('Failed to create material with categories', [
				'error' => $e->getMessage(),
				'data' => $data,
				'categories' => $materialCategory,
			]);
		}
	}
	public function updateMaterial($id, $data, $categoryIds)
	{
		return DB::transaction(function () use ($id, $data, $categoryIds) {
			$material = Material::find($id);

			if (!$material) {
				return null;
			}

			$material->update($data);
			$material->materialCategories()->sync($categoryIds);

			return $material;
		});
	}

	public function storeDeliveredMaterialItems($items, $delivered_material_id)
	{
		$dataToInsert = [];

		foreach ($items as $item) {
			$dataToInsert[] = [
				'material_id' => $item['material_id'],
				'delivered_material_id' => $delivered_material_id,
				'quantity' => $item['quantity'],
				'unit_id' => (int) $item['uom'],
			];
		}
		DeliveredMaterialItem::upsert($dataToInsert, ['delivered_material_id', 'material_id'], ['quantity', 'unit_id']);
	}

	public function storeDeliveredMaterial($data)
	{
		DB::beginTransaction();

		try {
			$deliveredMaterial = DeliveredMaterial::create([
				'daily_log_id' => $data['daily_log_id'],
				'project_id' => $data['project_id'],
				'delivered_by' => $data['delivered_by'],
				'time' => $data['delivered_time'],
				'notes' => $data['delivered_notes'],
			]);
			$this->storeDeliveredMaterialItems($data['materials'], $deliveredMaterial->id); // assuming $data['items'] holds the items

			DB::commit();
			return $deliveredMaterial;
		} catch (\Exception $e) {
			DB::rollBack();
			Log::error('Failed to store delivered material: ' . $e->getMessage());
			throw $e; // or return an error response
		}
	}

	public function getAllDeliveredMaterial($dailyLog)
	{
		return DeliveredMaterial::where('daily_log_id', $dailyLog)
			->with([
				'DeliveredMaterialItem',
				'DeliveredMaterialItem.material:id,name',
				'DeliveredMaterialItem.unit:id,name,abbreviation',
			])
			->get();
	}

	public function getAllNotes($dailyLog, $projectId)
	{
		$materialNote = MaterialNote::where('daily_log_id', $dailyLog)->where('project_id', $projectId)->first();
		return $materialNote;
	}

	public function getDeliveredMaterial($id)
	{
		return DeliveredMaterial::where('id', $id)->first();
	}
	public function updateDeliveredMaterial($id, $data)
	{
		DB::beginTransaction();

		try {
			DeliveredMaterial::where('id', $id)->update([
				'delivered_by' => $data['delivered_by'],
				'time' => $data['delivered_time'],
				'notes' => $data['delivered_notes'],
			]);
			$updatedMaterial = $this->updateDeliveredMaterialItems($data['materials'], $id);
			DB::commit();
			return $updatedMaterial;
		} catch (\Exception $e) {
			DB::rollBack();
			Log::error('Failed to store delivered update material: ' . $e->getMessage());
			throw $e; // or return an error response
		}
	}

	public function updateDeliveredMaterialItems($items, $delivered_material_id)
	{
		$existingItems = DeliveredMaterialItem::where('delivered_material_id', $delivered_material_id)
			->pluck('id')
			->toArray();

		$toBeDeleted = array_diff($existingItems, array_column($items, 'id'));

		if (count($toBeDeleted)) {
			DeliveredMaterialItem::whereIn('id', $toBeDeleted)->delete();
		}

		$dataToInsert = [];

		foreach ($items as $item) {
			$existingItem = DeliveredMaterialItem::where('delivered_material_id', $delivered_material_id)
				->where('id', $item['id'])
				->first();

			if ($existingItem) {
				$existingItem->update([
					'material_id' => $item['material_id'],
					'quantity' => $item['quantity'],
					'unit_id' => (int) $item['uom'],
				]);
			} else {
				$dataToInsert[] = [
					'material_id' => $item['material_id'],
					'delivered_material_id' => $delivered_material_id,
					'quantity' => $item['quantity'],
					'unit_id' => (int) $item['uom'],
				];
			}
		}

		if (count($dataToInsert)) {
			DeliveredMaterialItem::insert($dataToInsert);
		}
		return $dataToInsert;
	}

	public function deleteDeliveredMaterial($id)
	{
		return DeliveredMaterial::where('id', $id)->delete();
	}
	public function storeUsedMaterial($data)
	{
		return UsedMaterial::create($data);
	}

	public function getAllUsedMaterial($dailyLogId, $projectId)
	{
		return UsedMaterial::where('daily_log_id', $dailyLogId)
			->where('project_id', $projectId)
			->with('material:id,name', 'unit:id,abbreviation,name')
			->get();
	}
	public function getUsedMaterialById($id)
	{
		return UsedMaterial::where('id', $id)->first();
	}
	public function updateUsedMaterial($id, $data)
	{
		return UsedMaterial::where('id', $id)->update($data);
	}
	public function deleteUsedMaterial($id)
	{
		return UsedMaterial::where('id', $id)->delete();
	}
	//issues
	public function getIssues($logId, $projectId)
	{
		return IssuesAndConcern::where('daily_log_id', $logId)->where('project_id', $projectId)->get();
	}
	public function storeIssue($data)
	{
		return IssuesAndConcern::create($data);
	}

	public function getIssueById($id)
	{
		return IssuesAndConcern::where('id', $id)->first();
	}
	public function deleteIssue($id)
	{
		return IssuesAndConcern::where('id', $id)->delete();
	}

	//category
	public function getAllMaterialCategories()
	{
		return MaterialCategory::get();
	}

	public function addMaterialCategory($data)
	{
		return MaterialCategory::create($data);
	}

	public function deleteMaterialCategory($id)
	{
		return MaterialCategory::where('id', $id)->delete();
	}

	public function getMaterialByName($name)
	{
		return Material::where('name', $name)->with('materialCategoriesMaterial.entityMaterialCategory.entity')->first();
	}
}
