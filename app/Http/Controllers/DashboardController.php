<?php

namespace App\Http\Controllers;

use App\Services\AnalyticsService;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;

class DashboardController extends Controller {
	protected AnalyticsService $analyticsService;
	public function __construct(AnalyticsService $analyticsService) {
		$this->analyticsService = $analyticsService;
	}
	public function index() {
		try {
			$dashboardAnalytics = $this->analyticsService->getDashboardAnalytics();
			return Inertia::render('Dashboard/Home/index', $dashboardAnalytics);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
		}
	}

	public function projectHome() {
		try {
			$dashboardAnalytics = $this->analyticsService->getDashboardAnalytics();
			return Inertia::render('Dashboard/Home/index', $dashboardAnalytics);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
		}
	}
}
