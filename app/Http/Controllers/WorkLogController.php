<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Services\WorkLogService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class WorkLogController extends Controller
{
	protected $workLogService;
	public function __construct(WorkLogService $workLogService)
	{
		$this->workLogService = $workLogService;
	}

	public function index(Request $request)
	{
		try {
			$workLogs = $this->workLogService->handleGetAllWorkLogs($request);
			return response()->json([
				'workLogs' => $workLogs,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function store(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return redirect()->back()->withErrors(['error' => 'You don\'t have permission to add work log']);
			}
			$this->workLogService->handleStoreWorkLog($request);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function destroy($id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
			return redirect()->back()->withErrors(['error' => 'You don\'t have permission to delete work log']);
		}
		try {
			$this->workLogService->handleDeleteWorkLog($id);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
}
