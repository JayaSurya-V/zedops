<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TransferRequestService;
use Illuminate\Http\Request;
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

	public function store(Request $request)
	{
		try {
			$transferRequest = $this->transferRequestService->handleStoreTransferRequest($request);
			return response()->json([
				'success' => true,
				'message' => 'Transfer request created successfully.'
			], 201);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => $e->getMessage()], 500);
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
			return response()->json([
				'success' => true,
				'message' => 'Transfer request updated successfully.'
			]);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => $e->getMessage()], 500);
		}
	}

	public function destroy($id)
	{
		try {
			$this->transferRequestService->handleDeleteTransferRequest($id);
			return response()->json(['success' => 'Transfer request deleted successfully.']);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => 'Failed to delete transfer request.'], 500);
		}
	}
}
