<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Services\MaterialService;
use Illuminate\Support\Facades\Log;

class MaterialController extends Controller
{
	protected $materialService;
	public function __construct(MaterialService $materialService)
	{
		$this->materialService = $materialService;
	}
	public function material()
	{
		$material = $this->materialService->handleGetMaterialSettings();
		return Inertia::render('Settings/Material', ['materials' => $material]);
	}

	public function getAllMaterials()
	{
		try {
			$material = $this->materialService->handleGetMaterialSettings();
			return response()->json([
				'status' => true,
				'materials' => $material,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}
	public function storeMaterial(Request $request)
	{
		try {
			$this->materialService->handleStoreMaterialSettings($request);
			return redirect()->back()->with('success', 'Material added successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateMaterial(Request $request)
	{
		try {
			$this->materialService->handleUpdateMaterialSettings($request);
			return redirect()->back()->with('success', 'Material updated successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteMaterial(Request $request)
	{
		try {
			$this->materialService->handleDeleteMaterialSettings($request);
			return redirect()->back()->with('success', 'Material deleted successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	//material category
	public function materialCategory()
	{
		try {
			$materialCategory = $this->materialService->handleGetMaterialCategory();
			return response()->json([
				'status' => true,
				'material_categories' => $materialCategory,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function storeMaterialCategory(Request $request)
	{
		try {
			$this->materialService->handleStoreMaterialCategory($request);
			return redirect()->back()->with('success', 'Material category added successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteMaterialCategory($id)
	{
		try {
			$this->materialService->handleDeleteMaterialCategory($id);
			return redirect()->back()->with('success', 'Material category deleted successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
}
