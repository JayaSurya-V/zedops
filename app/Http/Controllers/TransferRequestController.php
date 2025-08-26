<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Services\TransferRequestService;
use Exception;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class TransferRequestController extends Controller
{
	private $transferRequestService;

	public function __construct(TransferRequestService $transferRequestService)
	{
		$this->transferRequestService = $transferRequestService;
	}

	public function index(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ["limit" => '0-10'];
			$transferRequests = $this->transferRequestService->handleGetAllTransferRequests($param);
			$totalCount = $this->transferRequestService->handleGetTransferRequestCount();
			return response()->json([
				'success' => true,
				'data' => $transferRequests,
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

	public function getTransferRequestList(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ["limit" => '0-10'];
			$transferRequests = $this->transferRequestService->handleGetAllTransferRequests($param);
			$totalCount = $this->transferRequestService->handleGetTransferRequestCount();
			return Inertia::render('SupplyChain/TransferRequest/TransferRequestDashboardPage', [
				'success' => true,
				'transferRequests' => $transferRequests,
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
			$transferRequests = $this->transferRequestService->handleGetAllTransferRequests($param);
			return response()->json([
				'success' => true,
				'data' => $transferRequests,
			]);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			], 500);
		}
	}

	public function store(Request $request)
	{
		try {
			$transferRequest = $this->transferRequestService->handleStoreTransferRequest($request);
			return redirect()->back()->with('success', 'Transfer request created successfully.');
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors('error', $e->getMessage());
		}
	}

	public function show($id)
	{
		try {
			$transferRequest = $this->transferRequestService->handleGetTransferRequestById($id);
			return response()->json([
				'success' => true,
				'data' => $transferRequest,
			], Response::HTTP_OK);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

	public function update(Request $request, $id)
	{
		try {
			$transferRequest = $this->transferRequestService->handleUpdateTransferRequest($request, $id);
			return redirect()->back()->with('success', 'Transfer request updated successfully.');
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->with('error', $e->getMessage());
		}
	}

	public function destroy($id)
	{
		try {
			$this->transferRequestService->handleDeleteTransferRequest($id);
			return redirect()->back()->with('success', 'Transfer request deleted successfully.');
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
}
