<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\RequestConfigService;

class RequestConfigurationController extends Controller
{
	protected $requestConfigService;
	public function __construct(RequestConfigService $requestConfigService)
	{
		$this->requestConfigService = $requestConfigService;
	}

	public function store(Request $request)
	{
		try {
			$config = $this->requestConfigService->handleStore($request);
			return redirect()->back()->with('success', 'Request configuration created successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors('error', $e->getMessage());
		}
	}

	public function show($request_type)
	{
		try {
			$config = $this->requestConfigService->getConfig($request_type);
			return response()->json([
				'status' => 'success',
				'message' => 'Request configuration retrieved successfully',
				'data' => $config,
			], 200);
		} catch (\Exception $e) {
			return response()->json([
				'status' => 'error',
				'message' => $e->getMessage(),
			], 500);
		}
	}

	public function destroy($id)
	{
		try {
			$this->requestConfigService->destroy($id);
			return redirect()->back()->with('success', 'Request configuration deleted successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors('error', $e->getMessage());
		}
	}

	public function update($id, Request $request)
	{
		try {
			$config = $this->requestConfigService->update($id, $request);
			return redirect()->back()->with('success', 'Request configuration updated successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors('error', $e->getMessage());
		}
	}
}
