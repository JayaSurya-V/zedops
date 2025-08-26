<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\WorkLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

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
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

	public function store(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return  throw new \Exception('You do not have permission to access this resource.',Response::HTTP_FORBIDDEN);
			}
			$this->workLogService->handleStoreWorkLog($request);
			 return response()->json(['message' => 'Work log created successfully.'],Response::HTTP_CREATED);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => $e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}
		public function destroy($id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
			return response()->json(['error' => 'You don\'t have permission to delete work log'], Response::HTTP_FORBIDDEN);
		}
		try {
			$this->workLogService->handleDeleteWorkLog($id);
			return response()->json(['message'=>'Work log deleted successfully.']);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['error' => $e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

}
