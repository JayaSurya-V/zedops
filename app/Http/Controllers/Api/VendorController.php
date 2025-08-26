<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\CompanyService;
use Illuminate\Http\Request;
use Laravel\Reverb\Loggers\Log;

class VendorController extends Controller
{
	protected CompanyService $companyService;
	public function __construct(
		CompanyService $companyService,
	) {
		$this->companyService = $companyService;
	}
	public function index(Request $request)
	{
		try {
			$data = $this->companyService->handleGetVendor($request);
			return response()->json($data);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => $e->getMessage(),
			]);
		}
	}
}
