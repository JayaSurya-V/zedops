<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\RFQService;
use Illuminate\Support\Facades\Log;

class QuotationController extends Controller
{
	protected $rfqService;

	public function __construct(RFQService $rfqService)
	{
		$this->rfqService = $rfqService;
	}

	public function rfqVendors(Request $request, $rfqId = null)
	{
		try {
			$quotations = $this->rfqService->handleGetQuotationsForRfq($rfqId);
			return response()->json([
				"status" => true,
				"data" => $quotations,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}

	public function show(Request $request)
	{
		try {
			$quotation = $this->rfqService->handleGetRfqQuotation($request);
			return response()->json([
				"status" => true,
				"data" => $quotation,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}

	public function update(Request $request)
	{
		try {
			$quotation = $this->rfqService->handleUpdateRfqQuotation($request);
			return response()->json([
				"status" => true,
				"data" => $quotation,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}

	public function destroy($id)
	{
		try {
			$this->rfqService->handleDeleteRfqQuotation($id);
			return response()->json(null, 204);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}
	public function compare($rfqId)
	{
		try {
			$quotations = $this->rfqService->handleGetCompareQuotations($rfqId);
			return response()->json([
				"status" => true,
				"data" => $quotations,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}

	public function finalize(Request $request)
	{
		try {
			$quotation = $this->rfqService->handleFinalizeRfqQuotation($request);
			return response()->json([
				"status" => true,
				"data" => $quotation,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}
}
