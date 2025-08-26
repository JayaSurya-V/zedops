<?php

namespace App\Repository;

use App\Models\TransferRequest;
use App\Models\TransferRequestItem;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class TransferRequestRepository
{
	public function getAll($start, $limit, $params)
	{
		$query = TransferRequest::query();
		$this->applyFilters($query, $params);
		$this->applySearch($query, $params);


		return $query->skip($start)->take($limit)->with(['items.material', 'creator', 'project', 'assignee'])->latest()->get();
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
					->orWhereHas('updator', function ($q) use ($search) {
						$q->where('name', 'like', '%' . $search . '%');
					});
			});
		}
	}

	public function getTransferRequestCount()
	{
		return TransferRequest::count();
	}

	public function store($data)
	{
		Log::info($data);
		DB::beginTransaction();
		try {
			$transferRequest = TransferRequest::create($data);
			$this->createTransferRequestItems($transferRequest->id, $data['items']);

			DB::commit();
			return $transferRequest;
		} catch (\Exception $e) {
			DB::rollBack();
			throw $e;
		}
	}
	protected function createTransferRequestItems($transferRequestId, $items)
	{
		$dataToInsert = [];
		foreach ($items as $item) {
			$dataToInsert[] = [
				'transfer_request_id' => $transferRequestId,
				'material_id' => $item['material_id'],
				'required_qty' => $item['required_qty'] ?? 0,
				'specifications' => $item['specifications'] ?? '',
				'notes' => $item['notes'] ?? '',
			];
		}
		return TransferRequestItem::insert($dataToInsert);
	}


	public function findById($id)
	{
		return TransferRequest::with(['items.material', 'creator', 'updator', 'assignee'])->findOrFail($id);
	}

	public function update($id, $data)
	{
		DB::beginTransaction();
		try {
			$transferRequest = $this->findById($id);
			$transferRequest->update($data);

			if (isset($data['items'])) {
				$transferRequest->items()->delete();
				$transferRequest->items()->createMany($data['items']);
			}

			DB::commit();
			return $transferRequest;
		} catch (\Exception $e) {
			DB::rollBack();
			throw $e;
		}
	}

	public function delete($id)
	{
		DB::beginTransaction();
		try {
			$transferRequest = $this->findById($id);
			$transferRequest->items()->delete();
			$transferRequest->delete();
			DB::commit();
			return true;
		} catch (\Exception $e) {
			DB::rollBack();
			throw $e;
		}
	}
}
