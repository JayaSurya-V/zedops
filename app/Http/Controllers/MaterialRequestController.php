<?php

namespace App\Http\Controllers;

use App\Services\MaterialRequestService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Exception;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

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
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$materialRequests = $this->materialRequestService->handleGetAllMaterialRequests($param);
			$totalCount = $this->materialRequestService->handleGetMaterialRequestCount();
			return response()->json([
				'success' => true,
				'data' => $materialRequests,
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

	public function getMaterialRequestList(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$materialRequests = $this->materialRequestService->handleGetAllMaterialRequests($param);
			$totalCount = $this->materialRequestService->handleGetMaterialRequestCount();
			return Inertia::render('SupplyChain/MaterialRequest/MaterialRequestDashboardPage', [
				'success' => true,
				'materialRequests' => $materialRequests,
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

	public function addMaterialRequest(Request $request)
	{
		try {
			$this->materialRequestService->handleStoreMaterialRequest($request);
			return redirect()->back()->with('success', 'Material request created successfully.');
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return back()->withErrors(['error' => $e->getMessage()]);
		}
	}

	public function getMaterialRequestById($id)
	{
		try {
			$materialRequest = $this->materialRequestService->handleGetMaterialRequestById($id);
			return response()->json([
				'success' => true,
				'data' => $materialRequest,
			], Response::HTTP_OK);
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

	public function editMaterialRequest(Request $request, $id)
	{
		try {
			$this->materialRequestService->handleUpdateMaterialRequest($request, $id);
			return redirect()->back()->with('success', 'Material request updated successfully.');
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return back()->withErrors(['error' => $e->getMessage()]);
		}
	}

	public function deleteMaterialRequest($id)
	{
		try {
			$this->materialRequestService->handleDeleteMaterialRequest($id);
			return redirect()->back()->with('success', 'Material request deleted successfully.');
		} catch (Exception $e) {
			Log::error($e->getMessage());
			return back()->withErrors($e->getMessage());
		}
	}
}
