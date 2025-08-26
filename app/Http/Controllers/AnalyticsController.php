<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\AnalyticsService;
use Illuminate\Support\Facades\Log;

class AnalyticsController extends Controller
{
	protected $analyticsService;
	public function __construct(AnalyticsService $analyticsService)
	{
		$this->analyticsService = $analyticsService;
	}
	public function directoryAnalytics()
	{
		try {
			$directories = $this->analyticsService->handleDirectoryAnalytics();
			return response()->json([
				'status' => 'success',
				'data' => $directories,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => 'error',
				'message' => $e->getMessage(),
			]);
		}
	}

	public function activityAnalytics(Request $request)
	{
		try {
			$start = $request->input('start', 0);
			$end = $request->input('end', 4);
			$activities = $this->analyticsService->handleActivityAnalytics($start, $end);
			return response()->json([
				'status' => 'success',
				'data' => $activities,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'status' => 'error',
				'message' => $e->getMessage(),
			]);
		}
	}
}
