<?php

namespace App\Repository;

use App\Models\PurchaseRequest;
use App\Models\PurchaseRequestItem;
use Exception;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class PurchaseRequestRepository
{
	public function create(array $data)
	{
		DB::beginTransaction();
		try {
			$purchaseRequest = PurchaseRequest::create($data);
			$this->createPurchaseRequestItems($purchaseRequest->id, $data['items']);
			DB::commit();
			return $purchaseRequest;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	protected function createPurchaseRequestItems($purchaseRequestId, $items)
	{
		$dataToInsert = [];
		foreach ($items as $item) {
			$dataToInsert[] = [
				'purchase_request_id' => $purchaseRequestId,
				'material_id' => $item['material_id'],
				'required_qty' => $item['required_qty'] ?? 0,
				'specifications' => $item['specifications'] ?? '',
				'notes' => $item['notes'] ?? '',
			];
		}
		PurchaseRequestItem::insert($dataToInsert);
	}

	public function update($id, array $data)
	{
		DB::beginTransaction();
		try {
			$purchaseRequest = PurchaseRequest::findOrFail($id);
			$purchaseRequest->update($data);

			if (isset($data['items'])) {
				$this->updatePurchaseRequestItems($id, $data['items']);
			}

			DB::commit();
			return $purchaseRequest;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	protected function updatePurchaseRequestItems($purchaseRequestId, $items)
	{
		$itemIds = array_filter(array_column($items, 'id'));

		PurchaseRequestItem::where('purchase_request_id', $purchaseRequestId)
			->whereNotIn('id', $itemIds)
			->delete();

		foreach ($items as $item) {
			PurchaseRequestItem::updateOrCreate(
				[
					'id' => $item['id'] ?? null,
					'purchase_request_id' => $purchaseRequestId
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
		return PurchaseRequest::with('project', 'items', 'rfqs', 'assignee')->find($id);
	}

	public function getAll($start, $limit, $param)
	{
		$query = PurchaseRequest::query();
		$this->applyFilters($query, $param);
		$this->applySearch($query, $param);

		return $query->with('project', 'items', 'rfqs.rfqItems', 'rfqs.rfqVendor', 'assignee')->orderBy('created_at', 'desc')->skip($start)->take($limit)->latest()->get();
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
					->orWhereHas('creator', function ($q) use ($search) {
						$q->where('name', 'like', '%' . $search . '%');
					})
					->orWhereHas('project', function ($q) use ($search) {
						$q->where('project_name', 'like', '%' . $search . '%');
					})
					->orWhereHas('updater', function ($q) use ($search) {
						$q->where('name', 'like', '%' . $search . '%');
					});
			});
		}
	}


	public function getTotalPurchaseRequestsCount()
	{
		return PurchaseRequest::count();
	}

	public function delete($id)
	{
		DB::beginTransaction();
		try {
			PurchaseRequestItem::where('purchase_request_id', $id)->delete();
			PurchaseRequest::findOrFail($id)->delete();
			DB::commit();
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	public function getCount()
	{
		return PurchaseRequest::count();
	}
}
