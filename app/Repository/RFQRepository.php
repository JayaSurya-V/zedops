<?php

namespace App\Repository;

use App\Models\Rfq;
use App\Models\RfqItem;
use App\Models\RfqQuotation;
use App\Models\RfqVendor;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class RFQRepository
{
	public function create(array $data)
	{
		DB::beginTransaction();
		try {
			Log::info("create 18");
			$rfq = Rfq::create($data);
			Log::info("create 20");
			$this->createRfqItems($rfq->id, $data['line_items']);

			$data['rfq_vendors'] = array_map(function ($vendorId) use ($rfq) {
				return [
					'rfq_vendor_id' => $vendorId ?? null,
					'rfq_id' => $rfq->id,
				];
			}, $data['rfq_vendors']);
			RfqVendor::insert($data['rfq_vendors']);
			Log::info("create 24");
			DB::commit();
			return $rfq;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}
	protected function createRfqItems($rfqId, $items)
	{
		Log::info("createRfqItems");
		$dataToInsert = [];
		foreach ($items as $item) {
			Log::info($item);
			$dataToInsert[] = [
				'rfq_id' => $rfqId,
				'material_id' => $item['material_id'],
				'item_code' => $item['item_code'],
				'item_name' => $item['item_name'],
				'brand' => $item['brand'],
				'model' => $item['model'],
				'required_qty' => $item['quantity'],
				'uom' => $item['uom'],
			];
		}
		Log::info("createRfqItems end");
		RfqItem::insert($dataToInsert);
	}

	public function update($id, array $data)
	{
		DB::beginTransaction();
		try {
			$rfq = Rfq::find($id);
			if (!$rfq) {
				throw new Exception('rfq not found');
			}
			$rfq->update($data);
			if (isset($data['line_items'])) {
				$rfq->rfqItems()->delete();
				$this->createRfqItems($rfq->id, $data['line_items']);
			}
			if (isset($data['rfq_vendors'])) {
				$rfq->rfqVendor()->delete();
				$data['rfq_vendors'] = array_map(function ($vendorId) use ($rfq) {
					return [
						'rfq_vendor_id' => $vendorId ?? null,
						'rfq_id' => $rfq->id,
					];
				}, $data['rfq_vendors']);
				RfqVendor::insert($data['rfq_vendors']);
			}
			DB::commit();
			return $rfq;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}


	public function find($id)
	{
		return Rfq::with('creator', 'updater', 'rfqItems', 'project', 'rfqVendor')->find($id);
	}

	public function getAll($start, $limit, $param = null)
	{
		$query = Rfq::query();
		$this->applyFilters($query, $param);
		$this->applySearch($query, $param);
		return $query->with('creator', 'updater', 'rfqItems', 'project')->orderBy('created_at', 'desc')->skip($start)->take($limit)->get();
	}
	protected function applyFilters($query, $param)
	{
		if (isset($param['status'])) {
			$query->where('status', $param['status']);
		}
		if (isset($param['project_id'])) {
			$query->where('project_id', $param['project_id']);
		}
	}
	protected function applySearch($query, $param)
	{
		if (isset($param['search'])) {
			$query->where('rfq_number', 'like', '%' . $param['search'] . '%')
				->orWhereHas('purchaseRequest', function ($q) use ($param) {
					$q->where('request_id', 'like', '%' . $param['search'] . '%');
				})
				->orWhereHas('project', function ($q) use ($param) {
					$q->where('project_name', 'like', '%' . $param['search'] . '%');
				})
				->orWhereHas('creator', function ($q) use ($param) {
					$q->where('name', 'like', '%' . $param['search'] . '%');
				});
		}
	}

	public function getTotalRfqsCount()
	{
		return Rfq::count();
	}

	public function delete($id)
	{
		DB::beginTransaction();
		try {
			Rfq::findOrFail($id)->delete();
			DB::commit();
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	public function createQuotation(array $data)
	{
		DB::beginTransaction();
		try {
			$rfqQuotation = RfqQuotation::create($data);
			DB::commit();
			return $rfqQuotation;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}
	public function insertQuotations(array $data)
	{
		DB::beginTransaction();
		try {
			$rfqQuotation = RfqQuotation::insert($data);
			DB::commit();
			return $rfqQuotation;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	public function updateQuotation($id, array $data)
	{
		DB::beginTransaction();
		try {
			$rfqQuotation = RfqQuotation::findOrFail($id);
			$rfqQuotation->update($data);
			DB::commit();
			return $rfqQuotation;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	public function updateRfqVendor($id, array $data)
	{
		$rfqVendorData = [
			'status' => 'quotes_received',
			'delivery_terms' => $data['delivery_term'],
			'payment_terms' => $data['payment_term'],
			'inclusive_notes' => $data['inclusive_notes'],
			'exclusive_notes' => $data['exclusive_notes'],
			'currency' => $data['currency'],
			'valid_until_date' => $data['valid_until_date'],
			'attachments' => $data['attachments'],
			'updated_by' => $data['updated_by'],
			'total_amount' => $data['total_quote_price'],
		];
		$rfqItems = [];
		foreach ($data['collected_quotes'] as $quote) {
			$rfqItems[] = [
				'id' => $quote['quote_id'],
				'unit_price' => $quote['unit_price'],
				'available_qty' => $quote['available_qty'],
				'availability' => $quote['availability_status'],
				'total_amount' => $quote['total_amt'],
				'created_by' => $data['updated_by'],
				'updated_by' => $data['updated_by'],
			];
		}
		DB::beginTransaction();
		try {
			$rfqVendor = RfqVendor::find($id);
			$rfqVendor->update($rfqVendorData);

			foreach ($rfqItems as $itemData) {
				$quoteId = $itemData['id'];
				unset($itemData['id']);
				RfqQuotation::where('id', $quoteId)->update($itemData);
			}

			DB::commit();
			return $rfqVendor;
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	public function deleteQuotation($id)
	{
		DB::beginTransaction();
		try {
			RfqQuotation::findOrFail($id)->delete();
			DB::commit();
		} catch (Exception $e) {
			Log::error($e->getMessage());
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	public function findQuotation($id)
	{
		return RfqQuotation::with('rfq', 'vendor', 'creator', 'updater')->find($id);
	}

	public function findVendorQuotation($vendorId, $rfqId)
	{
		return RfqVendor::where('id', $vendorId)->where('rfq_id', $rfqId)->with(['quotations.rfqItem.material'])->first();
	}

	public function getQuotationsForRfq($rfqId)
	{
		$query = RfqQuotation::query();
		if (!$rfqId) {
			return $query->get();
		}
		$query->where('rfq_id', $rfqId)->with(['vendor', 'rfq.purchaseRequest', 'creator', 'updater']);
		return $query->get();
	}

	public function getVendorForRfq($rfqId)
	{
		$query = RfqVendor::query();
		if (!$rfqId) {
			return $query->get();
		}
		$query->where('rfq_id', $rfqId)->with(['vendor', 'rfq.purchaseRequest', 'quotations.rfqItem']);
		return $query->get();
	}

	public function getQuotationsByRfqGroupedByVendor($rfqId)
	{
		return RfqQuotation::where('rfq_id', $rfqId)
			->with('vendor', 'rfq.rfqItems.material')
			->get()
			->groupBy('vendor_id');
	}
	public function findRfqVendor($vendorId, $rfqId)
	{
		return RfqVendor::with('quotations.rfqItem.material')->where('id', $vendorId)->where('rfq_id', $rfqId)->first();
	}

	public function findRfqNotEqualVendor($vendorId, $rfqId)
	{
		return RfqVendor::with('quotations')->where('id', '!=', $vendorId)->where('rfq_id', $rfqId)->get();
	}

	public function findAllVendor()
	{
		return RfqVendor::all();
	}

	public function findVendorById($id)
	{
		return RfqVendor::find($id);
	}
}
