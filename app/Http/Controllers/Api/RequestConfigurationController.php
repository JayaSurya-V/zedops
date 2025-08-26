<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RequestConfiguration;
use Illuminate\Http\Request;
use App\Services\RequestConfigService;

class RequestConfigurationController extends Controller
{
	protected $requestConfigService;
	public function __construct(RequestConfigService $requestConfigService)
	{
		$this->requestConfigService = $requestConfigService;
	}
	public function index()
	{
		return RequestConfiguration::all();
	}

	public function store(Request $request)
	{
		try {
			$config = $this->requestConfigService->handleStore($request);
			return response()->json([
				'status' => 'success',
				'message' => 'Request configuration created successfully',
			], 200);
		} catch (\Exception $e) {
			return response()->json([
				'status' => 'error',
				'message' => $e->getMessage(),
			], 500);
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
			return response()->json([
				'status' => 'success',
				'message' => 'Request configuration deleted successfully',
			], 200);
		} catch (\Exception $e) {
			return response()->json([
				'status' => 'error',
				'message' => $e->getMessage(),
			], 500);
		}
	}

	public function update($id, Request $request)
	{
		try {
			$config = $this->requestConfigService->update($id, $request);
			return response()->json([
				'status' => 'success',
				'message' => 'Request configuration updated successfully',
			], 200);
		} catch (\Exception $e) {
			return response()->json([
				'status' => 'error',
				'message' => $e->getMessage(),
			], 500);
		}
	}
}
