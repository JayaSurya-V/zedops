<?php

namespace App\Http\Controllers\Api\Procurements;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\RFQService;
use Illuminate\Support\Facades\Log;
use App\Http\Requests\StoreRfqRequest;
use App\Http\Requests\UpdateRfqRequest;
use App\Http\Requests\StoreRfqQuotationRequest;
use App\Http\Requests\UpdateRfqQuotationRequest;

class RFQController extends Controller
{
	protected $rfqService;
	public function __construct(RFQService $rfqService)
	{
		$this->rfqService = $rfqService;
	}

	public function index(Request $request)
	{
		try {
			$rfqs = $this->rfqService->handleGetAllRFQs($request);
			return response()->json($rfqs);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}

	public function store(Request $request)
	{
		try {
			$rfq = $this->rfqService->handleStoreRFQ($request);
			return response()->json([
				'message' => 'RFQ created successfully',
			], 200);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}

	public function show($id)
	{
		try {
			$rfq = $this->rfqService->handleGetRFQ($id);
			return response()->json($rfq);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}

	public function update(Request $request, $id)
	{
		try {

			$rfq = $this->rfqService->handleUpdateRFQ($request, $id);
			return response()->json([
				'message' => 'RFQ updated successfully',
				'data' => $rfq,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}

	public function destroy($id)
	{
		try {
			$this->rfqService->handleDeleteRFQ($id);
			return response()->json(['message' => 'RFQ deleted successfully'], 200);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}
}
