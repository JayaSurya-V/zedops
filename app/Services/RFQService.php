<?php

namespace App\Services;

use App\Http\Resources\FinalizeQuoteResource;
use App\Http\Resources\MaterialVendorCategoriesResource;
use App\Http\Resources\RFQResource;
use App\Http\Resources\RfqQuotationResource;
use Exception;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use App\Repository\RFQRepository;
use App\Repository\MaterialRepository;
use Illuminate\Support\Facades\Log;
use App\Http\Requests\StoreRfqRequest;
use App\Http\Requests\UpdateRfqRequest;
use App\Http\Requests\StoreRfqQuotationRequest;
use App\Http\Requests\UpdateRfqQuotationRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Request;

class RFQService
{
	protected $rfqRepository;
	protected $materialRepository;
	public function __construct(RFQRepository $rfqRepository, MaterialRepository $materialRepository)
	{
		$this->rfqRepository = $rfqRepository;
		$this->materialRepository = $materialRepository;
	}

	public function handleStoreRFQ($request)
	{
		$rule = [
			'purchase_request_id' => 'nullable|exists:purchase_requests,id',
			'due_date' => 'nullable|date',
			'notes' => 'nullable|string',
			'project_id' => 'nullable|exists:projects,id',
			'status' => 'nullable|in:pending,sent,closed',
			'line_items' => 'required|array',
			'line_items.*.material_id' => 'required|exists:master_materials,id',
			'line_items.*.item_code' => 'nullable|string',
			'line_items.*.item_name' => 'nullable|string',
			'line_items.*.brand' => 'nullable|string',
			'line_items.*.model' => 'nullable|string',
			'line_items.*.quantity' => 'required|numeric|min:0',
			'line_items.*.uom' => 'nullable|string',
			'rfq_vendors' => 'required|array',
			'rfq_vendors.*' => 'exists:vendors,id',
		];

		if ($request->input('status') === 'draft') {
			$rule = [
				'purchase_request_id' => 'nullable|exists:purchase_requests,id',
				'due_date' => 'nullable|date',
				'notes' => 'nullable|string',
				'project_id' => 'nullable|exists:projects,id',
				'status' => 'nullable|in:pending,sent,closed,draft',
				'line_items' => 'nullable|array',
				'rfq_vendors' => 'nullable|array',
				'rfq_vendors.*' => 'nullable|exists:vendors,id',
			];
		}
		$validate = $request->validate($rule);
		$rfq_number = substr(Str::uuid(), 0, 4);
		$user = Auth::user();
		$validate['rfq_number'] = 'RFQ-' . $rfq_number;
		$validate['created_by'] = $user->id;
		$validate['updated_by'] = $user->id;
		return $this->rfqRepository->create($validate);
	}

	public function handleGetRFQ($id)
	{
		$rfq = $this->rfqRepository->find($id);
		if (!$rfq) {
			throw new Exception('rfq not found');
		}
		return [
			'rfq_id' => $rfq->id,
			'project_name' => $rfq->project->project_name ?? 'N/A',
			'request_by' => $rfq->purchaseRequest->creator->name ?? 'N/A',
			'rfq_created_at' => $rfq->created_at,
			'pr_id' => $rfq->purchase_request_id,
			'mr_id' => $rfq->material_request_id,
			'pr_date' => $rfq->purchaseRequest->created_at ?? 'N/A',
			'due_date' => $rfq->due_date,
			'line_items' => $rfq->rfqItems->map(function ($item) {
				return [
					'material_id' => $item->material_id,
					'item_code' => $item->item_code,
					'item_name' => $item->item_name,
					'brand' => $item->brand,
					'model' => $item->model,
					'required_qty' => $item->required_qty,
					'description' => $item->description,
					'specifications' => $item->specifications,
					'uom' => $item->uom,
				];
			}),
			'rfq_vendors' => $rfq->rfqVendor ? $rfq->rfqVendor->map(function ($vendor) {
				return [
					'vendor_id' => $vendor->vendor->id ?? null,
					'vendor_name' => $vendor->vendor->name ?? 'N/A',
					'vendor_email' => $vendor->vendor->email ?? 'N/A',
					'vendor_phone' => $vendor->vendor->phone ?? 'N/A',
					'vendor_address' => $vendor->vendor->address ?? 'N/A',
					'quotes_status'	=> $vendor->status,
					"email_subject" => $vendor->email_subject,
					"email_body" => isset($vendor->email_body) ? json_decode($vendor->email_body) : null,
					"email_cc" => isset($vendor->email_cc) ? json_decode($vendor->email_cc) : null,
				];
			}) : [],
		];
	}

	public function handleGetAllRFQs($param)
	{
		[$start, $end] = $param['limit'] ? explode('-', $param['limit']) : ['0', '10'];

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$rfqs = $this->rfqRepository->getAll($start, $limit, $param);
		$total = $this->rfqRepository->getTotalRfqsCount();
		return [
			'data' => RFQResource::collection($rfqs),
			'total' => $total,
		];
	}

	public function handleUpdateRFQ($request, $id)
	{
		$rule = [
			'purchase_request_id' => 'nullable|exists:purchase_requests,id',
			'due_date' => 'nullable|date',
			'notes' => 'nullable|string',
			'project_id' => 'nullable|exists:projects,id',
			'status' => 'nullable|in:pending,sent,closed',
			'line_items' => 'required|array',
			'line_items.*.material_id' => 'required|exists:master_materials,id',
			'line_items.*.item_code' => 'nullable|string',
			'line_items.*.item_name' => 'nullable|string',
			'line_items.*.brand' => 'nullable|string',
			'line_items.*.model' => 'nullable|string',
			'line_items.*.quantity' => 'required|numeric|min:0',
			'line_items.*.uom' => 'nullable|string',
			'rfq_vendors' => 'required|array',
			'rfq_vendors.*' => 'exists:vendors,id',
		];

		if ($request->input('status') === 'draft') {
			$rule = [
				'purchase_request_id' => 'nullable|exists:purchase_requests,id',
				'project_id' => 'nullable|exists:projects,id',
				'due_date' => 'nullable|date',
				'notes' => 'nullable|string',
				'status' => 'nullable|in:pending,sent,closed,draft',
				'line_items' => 'nullable|array',
				'rfq_vendors' => 'nullable|array',
			];
		}

		$validate = $request->validate($rule);
		$user = Auth::user();
		$validate['updated_by'] = $user->id;
		return $this->rfqRepository->update($id, $validate);
	}

	public function handleDeleteRFQ($id)
	{
		$rfq = $this->rfqRepository->find($id);
		if (!$rfq) {
			throw new Exception('rfq not found');
		}
		return $rfq->delete();
	}

	public function handleUpdateRfqQuotation($request)
	{
		$validate = $request->validate([
			'quote_id' => 'required|exists:rfq_vendors,id',
			'collected_quotes' => 'required|array',
			'collected_quotes.*.quote_id' => 'required|exists:rfq_items,id',
			'collected_quotes.*.required_qty' => 'nullable',
			'collected_quotes.*.available_qty' => 'nullable',
			'collected_quotes.*.availability_status' => 'nullable',
			'collected_quotes.*.unit_price' => 'nullable',
			'collected_quotes.*.total_amt' => 'nullable',
			'delivery_term' => 'nullable',
			'payment_term' => 'nullable',
			'inclusive_notes' => 'nullable',
			'exclusive_notes' => 'nullable',
			'currency' => 'nullable',
			'valid_until_date' => 'nullable',
			'total_quote_price' => 'nullable',
			'attachments' => 'nullable|array',
		], [
			'quote_id.required' => 'Quote ID is required',
			'quote_id.exists' => 'Quote ID does not exist',
			'collected_quotes.*.quote_id.required' => 'Quote ID is required',
			'collected_quotes.*.quote_id.exists' => 'Quote ID does not exist',
		]);
		$user = Auth::user();
		$validate['updated_by'] = $user->id;
		$validate['attachments'] = json_encode($validate['attachments'] ?? []);
		return $this->rfqRepository->updateRfqVendor($validate['quote_id'], $validate);
	}

	public function handleDeleteRfqQuotation($id)
	{
		$rfqQuotation = $this->rfqRepository->findVendorById($id);
		if (!$rfqQuotation) {
			throw new Exception('rfq quotation not found');
		}
		return $rfqQuotation->delete();
	}

	public function handleGetRfqQuotation($request)
	{
		$vendorId = $request->vendorId ?? null;
		$rfqId = $request->rfqId ?? null;
		$rfqQuotation = $this->rfqRepository->findVendorQuotation($vendorId, $rfqId);
		if (!$rfqQuotation) {
			throw new Exception('rfq quotation not found');
		}
		return [
			"quote_id" => $rfqQuotation->id,
			"collected_quotes" => $rfqQuotation->quotations->map(function ($quotation) {
				return [
					"vendor_id" => $quotation->rfq_vendor_id,
					"quote_id" => $quotation->id,
					"material_id" => $quotation->rfqItem->material_id ?? null,
					"item_code" => $quotation->rfqItem->item_code ?? null,
					"item_name" => $quotation->rfqItem->item_name ?? null,
					"brand" => $quotation->rfqItem->brand ?? null,
					"model" => $quotation->rfqItem->model ?? null,
					"required_qty" => $quotation->rfqItem->required_qty ?? null,
					"available_qty" => $quotation->available_qty,
					"availability_status" => $quotation->availability,
					"uom" => $quotation->rfqItem->uom,
					"unit_price" => $quotation->unit_price,
					"total_amt" => $quotation->total_amount,
				];
			}),
			"delivery_term" => $rfqQuotation->delivery_terms,
			"payment_term" => $rfqQuotation->payment_terms,
			"inclusive_notes" => $rfqQuotation->inclusive_notes,
			"exclusive_notes" => $rfqQuotation->exclusive_notes,
			"currency" => $rfqQuotation->currency,
			"valid_until_date" => $rfqQuotation->valid_until_date,
			"attachments" => $rfqQuotation->attachments,
			"total_quote_price" => $rfqQuotation->total_amount,
		];
	}

	public function handleGetQuotationsForRfq($rfqId = null)
	{
		Log::info("init get vendor quotations for rfq");
		$quotations = $this->rfqRepository->getVendorForRfq($rfqId);
		if (!$quotations) {
			throw new Exception('no quotations found for this rfq');
		}
		Log::info("end get vendor quotations for rfq");
		Log::info($quotations);
		return RfqQuotationResource::collection($quotations);
	}

	public function handleGetCompareQuotations($rfqId)
	{
		$quotations = $this->rfqRepository->getVendorForRfq($rfqId);
		if (!$quotations || $quotations->isEmpty()) {
			throw new Exception('no quotations found for this rfq');
		}
		$result = [];
		Log::info($quotations);
		foreach ($quotations as $quotation) {
			$vendor = $quotation->vendor ?? null;
			$vendorData = [
				'vendor_id' => $quotation->id ?? null,
				'vendor_name' => $vendor->name ?? null,
				'email' => $vendor->email ?? null,
				'phone' => $vendor->phone ?? null,
				'address' => $vendor->address ?? null,
				'status' => $quotation->approved_status,
				'vendor_quotes' => [],
			];


			foreach ($quotation->quotations as $item) {
				$vendorData['vendor_quotes'][] = [
					'item_name' => $item->rfqItem->item_name,
					'item_code' => $item->rfqItem->item_code,
					'required_qty' => $item->rfqItem->required_qty,
					'available_qty' => $item->available_qty,
					'availability_status' => $item->availability,
					'uom' => $item->rfqItem->uom,
					'unit_price' => $item['unit_price'],
					'total_price' => $item['total_amount'],
					'delivery_term' => $quotation->delivery_terms,
					'payment_term' => $quotation->payment_terms,
				];
			}
			$result[] = $vendorData;
		}

		return $result;
	}

	public function createMultipleQuotation($data)
	{
		Log::info("init multiple quotation");
		$vendor_id = $data['rfq_vendor_id'];
		$rfq_id = $data['rfq_id'];
		$find_rfq = $this->rfqRepository->find($rfq_id);

		if (!$find_rfq) {
			throw new Exception('RFQ not found');
		}

		$user = Auth::user();
		$quotations = [];
		foreach ($find_rfq->rfqItems as $item) {
			$quotation_data = [
				'rfq_id' => $rfq_id ?? null,
				'rfq_item_id' => $item->id ?? null,
				'rfq_vendor_id' => $vendor_id ?? null,
				'created_by' => $user->id,
				'updated_by' => $user->id,
			];
			$quotations[] = $quotation_data;
		}
		Log::info("building quotation data");
		$this->rfqRepository->insertQuotations($quotations);
		Log::info("end creating multiple quotation");
		return $quotations;
	}

	public function handleFinalizeRfqQuotation($request)
	{
		$validate = $request->validate([
			'rfq_id' => 'required|exists:rfqs,id',
			'rfq_vendor_id' => 'required|exists:rfq_vendors,id',
		]);


		$rfqVendor = $this->rfqRepository->findRfqVendor($validate['rfq_vendor_id'], $validate['rfq_id']);
		if (!$rfqVendor) {
			throw new Exception('RFQ not found');
		}
		if ($rfqVendor->approved_status == 'approved') {
			throw new Exception('RFQ already approved');
		}
		if ($rfqVendor->approved_status == 'rejected') {
			throw new Exception('RFQ already rejected');
		}
		return $this->updateRfqVendorStatus($rfqVendor);
	}

	protected function updateRfqVendorStatus($rfqVendor)
	{
		DB::beginTransaction();
		try {
			Log::info("init update rfq rejected vendor status");
			$this->rejectQuotation($rfqVendor->id, $rfqVendor->rfq_id);
			Log::info("end update rfq rejected vendor status");
			Log::info("init update rfq selected vendor status");
			$rfqVendor->status = 'closed';
			$rfqVendor->approved_status = 'approved';
			$rfqVendor->quotations->map(function ($quotation) {
				$quotation->status = 'finalized';
				$quotation->updated_by = Auth::user()->id;
				$quotation->save();
			});
			$rfqVendor->save();
			Log::info("end update rfq selected vendor status");
			DB::commit();
			return $rfqVendor;
		} catch (Exception $e) {
			DB::rollBack();
			throw new Exception($e->getMessage());
		}
	}

	protected function rejectQuotation($rfqVendorId, $rfqId)
	{
		$rfqRejectedVendor = $this->rfqRepository->findRfqNotEqualVendor($rfqVendorId, $rfqId);
		if (!$rfqRejectedVendor) {
			throw new Exception('RFQ not found');
		}
		$rfqRejectedVendor->map(function ($vendor) {
			$vendor->status = 'closed';
			$vendor->approved_status = 'rejected';
			if (!empty($vendor->quotations)) {
				$vendor->quotations->map(function ($quotation) {
					$quotation->status = 'rejected';
					$quotation->updated_by = Auth::user()->id;
					$quotation->save();
				});
			}
			$vendor->save();
		});
		return $rfqRejectedVendor;
	}
}
