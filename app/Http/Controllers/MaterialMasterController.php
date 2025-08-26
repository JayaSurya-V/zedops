<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Services\MaterialMasterService;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class MaterialMasterController extends Controller
{
	protected $materialMasterService;
	public function __construct(MaterialMasterService $materialMasterService)
	{
		$this->materialMasterService = $materialMasterService;
	}
	public function index(Request $request, $type = 'main')
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$response = $this->materialMasterService->handleMaterialMasterGetAllCategories($param, $type);
			return response()->json([
				'status' => true,
				'data' => $response['data'],
				'total_count' => $response['total_count'],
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
			return redirect()->back()->with('success', "$type Category created successfully");
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors('error', $e->getMessage());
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
			return redirect()->back()->with('success', 'Category updated successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors('error', $e->getMessage());
		}
	}

	public function destroy($id)
	{
		try {
			$this->materialMasterService->handleMaterialMasterDeleteCategory($id);
			return redirect()->back()->with('success', 'Category deleted successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors('error', $e->getMessage());
		}
	}

	public function getAllMaterials(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$materials = $this->materialMasterService->handleMaterialMasterGetAllMaterials();
			$mainCategories = $this->materialMasterService->handleMaterialMasterGetAllCategories($param, 'main');
			$subCategories = $this->materialMasterService->handleMaterialMasterGetAllCategories($param, 'sub');
			return Inertia::render('MaterialMaster/MaterialMasterDashboardPage', [
				'materials' => $materials,
				'mainCategories' => $mainCategories,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function getAllMaterialCategories(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$mainCategories = $this->materialMasterService->handleMaterialMasterGetAllCategories($param, 'main');
			return response()->json([
				'status' => true,
				'data' => $mainCategories,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function getAllMaterialItems(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$materials = $this->materialMasterService->handleMaterialMasterGetAllMaterials($param);
			return response()->json([
				'status' => true,
				'data' => $materials,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function getAllMaterialCategoryList(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$mainCategories = $this->materialMasterService->handleMaterialMasterGetAllCategories($param, 'main');
			return Inertia::render('MaterialMaster/Category/MaterialCategoryDashboardPage', [
				'mainCategories' => $mainCategories
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function getAllMaterialList(Request $request)
	{
		try {
			$materials = $this->materialMasterService->handleMaterialMasterGetAllMaterials($request);
			return Inertia::render('MaterialMaster/MaterialItem/MaterialItemDashboardPage', [
				'materials' => $materials,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function allMaterialLists(Request $request)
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

	public function storeMaterialMaster(Request $request)
	{
		try {
			$res = $this->materialMasterService->handleMaterialMasterCreateMaterial($request);
			return redirect()->back()->with('success', 'Material created successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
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

	public function updateMaterialMasterById(Request $request, $id = null)
	{
		try {
			$res = $this->materialMasterService->handleMaterialMasterUpdateMaterial($request, $id);
			return redirect()->back()->with('success', 'Material updated successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function destroyMaterialMasterById($id = null)
	{
		try {
			$this->materialMasterService->handleMaterialMasterDeleteMaterial($id);
			return redirect()->back()->with('success', 'Material deleted successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function getAllMaterialBrand()
	{
		try {
			$res = $this->materialMasterService->handleMaterialMasterGetAllBrand();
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
	public function storeMaterialBrand(Request $request)
	{
		try {
			$res = $this->materialMasterService->handleMaterialMasterStoreBrand($request);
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
	public function destroyMaterialBrand($id)
	{
		try {
			$res = $this->materialMasterService->handleMaterialMasterDestroyBrand($id);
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
}
