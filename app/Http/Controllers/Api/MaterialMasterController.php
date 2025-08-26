<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\MaterialMasterService;
use Illuminate\Support\Facades\Log;

class MaterialMasterController extends Controller
{
	protected $materialMasterService;
	public function __construct(MaterialMasterService $materialMasterService)
	{
		$this->materialMasterService = $materialMasterService;
	}
	public function storeMaterialMaster(Request $request)
	{
		try {
			$res = $this->materialMasterService->handleMaterialMasterCreateMaterial($request);
			return response()->json([
				'status' => true,
				'message' => 'Material created successfully',
				'data' => $res,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function viewMaterialMasterById($id = null)
	{
		try {
			$res = $this->materialMasterService->handleMaterialMasterViewMaterial($id);
			return response()->json([
				'status' => true,
				'data' => $res,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function getAllMaterialList(Request $request)
	{
		try {
			$materials = $this->materialMasterService->handleMaterialMasterGetAllMaterials($request);
			return response()->json([
				'status' => true,
				'data' => $materials,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function index(Request $request, $type = 'main')
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '1-10'];
			$response = $this->materialMasterService->handleMaterialMasterGetAllCategories($param, $type);
			$totalCount = $this->materialMasterService->getTotalCategoriesCount($type);
			return response()->json([
				'status' => true,
				'data' => $response,
				'total_count' => $totalCount,
				'type' => $type,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function create(Request $request, $type = 'main')
	{
		try {
			$this->materialMasterService->handleMaterialMasterCreateCategory($request, $type);
			return response()->json([
				'status' => true,
				'message' => "$type Category created successfully",
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function view($id)
	{
		try {
			$res = $this->materialMasterService->handleMaterialMasterViewCategory($id);
			return response()->json([
				'status' => true,
				'data' => $res,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function update(Request $request, $id, $type = 'main')
	{
		try {
			$this->materialMasterService->handleMaterialMasterUpdateCategory($request, $id, $type);
			return response()->json([
				'status' => true,
				'message' => 'Category updated successfully',
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function destroy($id)
	{
		try {
			$this->materialMasterService->handleMaterialMasterDeleteCategory($id);
			return response()->json([
				'status' => true,
				'message' => 'Category deleted successfully',
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}
}
