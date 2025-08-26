<?php

namespace App\Http\Controllers\Procurements;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\RFQService;
use Illuminate\Support\Facades\Log;

class RfqController extends Controller
{
	protected $rfqService;
	public function __construct(RFQService $rfqService)
	{
		$this->rfqService = $rfqService;
	}

	public function index(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$rfqs = $this->rfqService->handleGetAllRFQs($param);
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
			return redirect()->back()->with('success', 'RFQ created successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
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
			return redirect()->back()->with('success', 'RFQ updated successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function destroy($id)
	{
		try {
			$this->rfqService->handleDeleteRFQ($id);
			return redirect()->back()->with('success', 'RFQ deleted successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
}
