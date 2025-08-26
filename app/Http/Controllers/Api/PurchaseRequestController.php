<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PurchaseRequestService;
use Illuminate\Http\Request;
use Exception;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class PurchaseRequestController extends Controller
{
	private $purchaseRequestService;

	public function __construct(PurchaseRequestService $purchaseRequestService)
	{
		$this->purchaseRequestService = $purchaseRequestService;
	}


	public function getAllPurchaseRequests(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ["limit" => '0-10'];
			$purchaseRequests = $this->purchaseRequestService->handleGetAllPurchaseRequests($param);
			$totalCount = $this->purchaseRequestService->getTotalPurchaseRequestsCount();
			return response()->json([
				'success' => true,
				'data' => $purchaseRequests,
				'total_count' => $totalCount,
			]);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			], 500);
		}
	}

	public function addPurchaseRequest(Request $request)
	{
		try {
			$this->purchaseRequestService->handleStorePurchaseRequest($request);
			return response()->json(['success' => 'Purchase request created successfully.'], 201);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => $e->getMessage()], 500);
		}
	}

	public function getPurchaseRequestById($id)
	{
		try {
			$purchaseRequest = $this->purchaseRequestService->handleGetPurchaseRequestById($id);
			return response()->json([
				'success' => true,
				'data' => $purchaseRequest,
			], Response::HTTP_OK);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

	public function editPurchaseRequest(Request $request, $id)
	{
		try {
			$this->purchaseRequestService->handleUpdatePurchaseRequest($request, $id);
			return response()->json(['success' => 'Purchase request updated successfully.']);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => $e->getMessage()], 500);
		}
	}

	public function deletePurchaseRequest($id)
	{
		try {
			$this->purchaseRequestService->handleDeletePurchaseRequest($id);
			return response()->json(['success' => 'Purchase request deleted successfully.']);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => 'Failed to delete purchase request.'], 500);
		}
	}
}
