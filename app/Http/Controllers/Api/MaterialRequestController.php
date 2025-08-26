<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Exception;
use Illuminate\Support\Facades\Log;
use App\Services\MaterialRequestService;

class MaterialRequestController extends Controller
{
	private $materialRequestService;

	public function __construct(MaterialRequestService $materialRequestService)
	{
		$this->materialRequestService = $materialRequestService;
	}


	public function getAllMaterialRequests(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '1-10'];
			$materialRequests = $this->materialRequestService->handleGetAllMaterialRequests($param);
			$totalCount = $this->materialRequestService->handleGetMaterialRequestCount();
			return response()->json([
				'message' => 'success',
				'data' => $materialRequests,
				'total_count' => $totalCount,
			]);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => 'error',
				'data' => $e->getMessage(),
			], 500);
		}
	}

	public function addMaterialRequest(Request $request)
	{
		try {
			Log::info("Material request created successfully.");
			$this->materialRequestService->handleStoreMaterialRequest($request);
			return response()->json(['success' => 'Material request created successfully.']);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => $e->getMessage()], 500);
		}
	}

	public function getMaterialRequestById($id)
	{
		try {
			$materialRequest = $this->materialRequestService->handleGetMaterialRequestById($id);
			if (!$materialRequest) {
				return response()->json(['error' => 'Material request not found.'], 404);
			}
			return response()->json($materialRequest);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => 'Failed to fetch material request details.'], 500);
		}
	}

	public function editMaterialRequest(Request $request, $id)
	{
		try {
			$this->materialRequestService->handleUpdateMaterialRequest($request, $id);
			return response()->json([
				'message' => 'success',
				'data' => 'Material request updated successfully.',
			]);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => $e->getMessage()], 500);
		}
	}

	public function deleteMaterialRequest($id)
	{
		try {
			$this->materialRequestService->handleDeleteMaterialRequest($id);
			return response()->json([
				'message' => 'success',
				'data' => 'Material request deleted successfully.',
			]);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => 'error',
				'data' => $e->getMessage(),
			], 500);
		}
	}

	public function list(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$materialRequests = $this->materialRequestService->handleGetAllMaterialRequests($param);
			return response()->json([
				'success' => true,
				'data' => $materialRequests,
			]);
		} catch (Exception $exception) {
			Log::error($exception->getMessage());
			return response()->json([
				'success' => false,
				'message' => $exception->getMessage(),
			], 500);
		}
	}
}
