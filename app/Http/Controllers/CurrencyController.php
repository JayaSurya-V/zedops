<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

use App\Services\CurrencyService;

class CurrencyController extends Controller {
	protected $currencyService;

	public function __construct(CurrencyService $currencyService) {
		$this->currencyService = $currencyService;
	}
	public function allCurrency() {
		try {
			$currency = $this->currencyService->handleGetAllCurrencies();
			return response()->json([
				'status' => true,
				'message' => 'All currencies',
				'currency' => $currency,
			]);
		} catch (\Exception $e) {
			Log::error($e);
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function assignCurrency(Request $request) {
		try {
			$this->currencyService->handleAssignCurrency($request);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e);
			return redirect()->back()->with($e->getMessage());
		}
	}
}
