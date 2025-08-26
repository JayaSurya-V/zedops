<?php

namespace App\Http\Controllers\Procurements;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use App\Services\ProcurementService;
use App\Http\Controllers\Controller;

class ProcurementController extends Controller
{
	protected $procurementService;

	public function __construct(ProcurementService $procurementService)
	{
		$this->procurementService = $procurementService;
	}

	public function procurements()
	{
		return Inertia::render('SupplyChain/Procurement/ProcurementDashboardPage');
	}

	public function materialRequests(Request $request)
	{
		try {
			$type = $request->input('type', 'all');
			$param = $request->all();
			if (!isset($param['limit'])) {
				$param['limit'] = '0-10';
			}
			$res = $this->procurementService->handleGetAllMaterialRequests($param, $type);
			return Inertia::render('SupplyChain/Procurement/MaterialRequestPage', [
				'requests' => $res,
				'type' => $type,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function viewMaterialRequest($id)
	{
		try {
			$materialRequest = $this->procurementService->handleGetMaterialRequest($id);
			// return Inertia::render('SupplyChain/Procurement/ViewMaterialRequestPage', [
			// 	'request' => $materialRequest,
			// ]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
}
