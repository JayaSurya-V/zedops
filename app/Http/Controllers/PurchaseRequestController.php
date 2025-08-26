<?php

namespace App\Http\Controllers;

use App\Services\PurchaseRequestService;
use Illuminate\Http\Request;
use Inertia\Inertia;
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
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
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

	public function getPurchaseRequestList(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$purchaseRequests = $this->purchaseRequestService->handleGetAllPurchaseRequests($param);
			$totalCount = $this->purchaseRequestService->getTotalPurchaseRequestsCount();
			return Inertia::render('SupplyChain/PurchaseRequest/PurchaseRequestDashboardPage', [
				'success' => true,
				'purchaseRequests' => $purchaseRequests,
				'totalCount' => $totalCount,
			]);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			], 500);
		}
	}

	public function list(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ["limit" => '0-10'];
			$purchaseRequests = $this->purchaseRequestService->handleGetAllPurchaseRequests($param);
			return response()->json([
				'success' => true,
				'data' => $purchaseRequests,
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
			return redirect()->back()->with('success', 'Purchase request created successfully.');
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return back()->withErrors(['error' => $e->getMessage()]);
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
			return redirect()->back()->with('success', 'Purchase request updated successfully.');
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return back()->withErrors(['error' => $e->getMessage()]);
		}
	}

	public function deletePurchaseRequest($id)
	{
		try {
			$this->purchaseRequestService->handleDeletePurchaseRequest($id);
			return redirect()->back()->with('success', 'Purchase request deleted successfully.');
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return back()->withErrors(['error' => $e->getMessage()]);
		}
	}
}
