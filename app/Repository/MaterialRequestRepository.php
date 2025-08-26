<?php

namespace App\Repository;

use App\Models\MaterialRequest;
use App\Models\MaterialRequestItem;
use App\Models\MasterMaterial;
use Exception;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class MaterialRequestRepository
{
	public function create(array $data)
	{
		DB::beginTransaction();
		try {
			$materialRequest = MaterialRequest::create($data);
			$this->createMaterialRequestItems($materialRequest->id, $data['items']);
			$transferRequests = [];
			$purchaseRequests = [];
			// Automation logic
			foreach ($materialRequest->items as $item) {
				$requestedQty = $item->required_qty / 2;
				$transferRequest = $this->createTransferRequest($materialRequest, $item, $requestedQty);
				$purchaseRequest = $this->createPurchaseRequest($materialRequest, $item, $requestedQty);
				$transferRequests[] = $transferRequest;
				$purchaseRequests[] = $purchaseRequest;
			}
			$materialRequest->line_items = [
				'transfer_requests' => $transferRequests,
				'purchase_requests' => $purchaseRequests,
			];
			Log::info(json_encode([
				'transfer_requests' => $transferRequests,
				'purchase_requests' => $purchaseRequests,
			]));
			$materialRequest->save();
			DB::commit();
			return $materialRequest;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	protected function createMaterialRequestItems($materialRequestId, $items)
	{
		$dataToInsert = [];
		foreach ($items as $item) {
			$dataToInsert[] = [
				'material_request_id' => $materialRequestId,
				'material_id' => $item['material_id'],
				'required_qty' => $item['required_qty'] ?? 0,
				'specifications' => $item['specifications'] ?? '',
				'notes' => $item['notes'] ?? '',
			];
		}
		MaterialRequestItem::insert($dataToInsert);
	}

	protected function createTransferRequest($materialRequest, $item, $quantity)
	{
		$masterMaterial = MasterMaterial::with('brand', 'uom')->find($item->material_id);
		$transferRequest = [
			'request_id' => 'TR-' . time(),
			'material_id' => $materialRequest->id,
			'code' => $masterMaterial->item_code,
			'name' => $masterMaterial->name,
			'specifications' => $masterMaterial->specification_desc,
			"brand" => $masterMaterial->brand->name ?? "N/A",
			'model' => $masterMaterial->model ?? "N/A",
			'description' => $masterMaterial->description,
			'requested_quantity' => $quantity,
			'uom' => $masterMaterial->uom->name ?? "N/A",
		];
		return $transferRequest;
	}

	protected function createPurchaseRequest($materialRequest, $item, $quantity)
	{
		$masterMaterial = MasterMaterial::with('brand', 'uom')->find($item->material_id);
		$purchaseRequest = [
			'request_id' => 'PR-' . time(),
			'material_id' => $materialRequest->id,
			'code' => $masterMaterial->item_code,
			'name' => $masterMaterial->name,
			'specifications' => $masterMaterial->specification_desc,
			"brand" => $masterMaterial->brand->name ?? "N/A",
			'model' => $masterMaterial->model ?? "N/A",
			'description' => $masterMaterial->description,
			'requested_quantity' => $quantity,
			'uom' => $masterMaterial->uom->name ?? "N/A",
		];
		return $purchaseRequest;
	}

	public function update($id, array $data)
	{
		DB::beginTransaction();
		try {
			$materialRequest = MaterialRequest::findOrFail($id);
			$materialRequest->update($data);

			if (isset($data['items'])) {
				$this->updateMaterialRequestItems($id, $data['items']);
			}

			DB::commit();
			return $materialRequest;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	protected function updateMaterialRequestItems($materialRequestId, $items)
	{
		$itemIds = array_filter(array_column($items, 'id'));

		MaterialRequestItem::where('material_request_id', $materialRequestId)
			->whereNotIn('id', $itemIds)
			->delete();

		foreach ($items as $item) {
			MaterialRequestItem::updateOrCreate(
				[
					'id' => $item['id'] ?? null,
					'material_request_id' => $materialRequestId
				],
				[
					'material_id' => $item['material_id'],
					'required_qty' => $item['required_qty'] ?? 0,
					'specifications' => $item['specifications'] ?? '',
					'notes' => $item['notes'] ?? '',
				]
			);
		}
	}

	public function find($id)
	{
		return MaterialRequest::with('items', 'assignee')->find($id);
	}

	public function getAll($start, $limit, $param)
	{
		$query = MaterialRequest::query();
		$this->applyFilters($query, $param);
		$this->applySearch($query, $param);

		return $query->with('items', 'project', 'createdBy', 'updatedBy')->orderByDesc('id')->skip($start)->take($limit)->get();
	}
	private function applyFilters($query, $filterType)
	{
		if (!empty($filterType['project_id'])) {
			$query->where('project_id', $filterType['project_id']);
		}
		if (!empty($filterType['status'])) {
			$query->where('status', $filterType['status']);
		}
	}
	private function applySearch($query, $filterType)
	{
		if (!empty($filterType['search'])) {
			$search = $filterType['search'];
			$query->where(function ($q) use ($search) {
				$q->where('request_id', 'like', '%' . $search . '%')
					->orWhere('title', 'like', '%' . $search . '%')
					->orWhere('description', 'like', '%' . $search . '%')
					->orWhere('project_id', 'like', '%' . $search . '%')
					->orWhere('due_date', 'like', '%' . $search . '%')
					->orWhere('priority', 'like', '%' . $search . '%')
					->orWhere('status', 'like', '%' . $search . '%')
					->orWhereHas('createdBy', function ($q) use ($search) {
						$q->where('name', 'like', '%' . $search . '%');
					})
					->orWhereHas('project', function ($q) use ($search) {
						$q->where('project_name', 'like', '%' . $search . '%');
					})
					->orWhereHas('updatedBy', function ($q) use ($search) {
						$q->where('name', 'like', '%' . $search . '%');
					});
			});
		}
	}


	public function getMaterialRequestCount()
	{
		return MaterialRequest::count();
	}

	public function delete($id)
	{
		DB::beginTransaction();
		try {
			MaterialRequestItem::where('material_request_id', $id)->delete();
			MaterialRequest::findOrFail($id)->delete();
			DB::commit();
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}
}
