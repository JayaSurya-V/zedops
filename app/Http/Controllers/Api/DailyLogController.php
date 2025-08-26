<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ProjectService;
use Illuminate\Http\Request;
use App\Services\DailyLogService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;
class DailyLogController extends Controller
{
    protected ProjectService $projectService;
    protected DailyLogService $dailyLogService;
    public function __construct(ProjectService $projectService, DailyLogService $dailyLogService)
    {
        $this->projectService = $projectService;
        $this->dailyLogService = $dailyLogService;
    }

    	public function dailyLog(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.none')) {
			return response()->json(['error' => 'You do not have permission to access this resource.'], Response::HTTP_FORBIDDEN);
		}
		try {
			if ($user->hasPermissionTo('projects.dailylog.read-only') || $user->hasPermissionTo('projects.dailylog.own-data') || $user->hasPermissionTo('projects.dailylog.all-data')) {
				$project = $this->projectService->handleGetProjectById($id);
                if (!$project) {
                    return response()->json(['error' => 'Project not found'], Response::HTTP_NOT_FOUND);
                }
				$dailyLogs = $this->projectService->handleGetDailyLogs($project->id);
                return response()->json([
                    'message' => 'Daily logs retrieved successfully.',
                    'status' => true,
                    'data'=> $dailyLogs
                ], Response::HTTP_OK);

			}
		} catch (\Exception $e) {
			Log::error($e);
			return response()->json(['error' => $e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}
    public function dailyLogStore(Request $request)
	{
		 $this->projectService->handleDailyLogStore($request);
        return response()->json(['message' => 'Daily log added successfully.'], Response::HTTP_OK);
	}

	public function dailyLogGeneralDetails(Request $request, $id, $logId)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.none') || $user->hasPermissionTo('projects.dailylog.none')) {
			return response()->json(['error' => 'You do not have permission to access this resource.'], Response::HTTP_FORBIDDEN);
		}
		try {
			if ($user->hasPermissionTo('projects.read-only') || $user->hasPermissionTo('projects.own-data') || $user->hasPermissionTo('projects.all-data') || $user->hasPermissionTo('projects.dailylog.read-only') || $user->hasPermissionTo('projects.dailylog.own-data') || $user->hasPermissionTo('projects.dailylog.all-data')) {
				$project = $this->projectService->handleGetProjectById($id);
				$dailyLogDetails = $this->projectService->handleGetDailyLogById($logId, $project->id);
				return response()->json([
					'message' => 'Daily log details retrieved successfully.',
					'status' => true,
					'data'=> $dailyLogDetails
				], Response::HTTP_OK);
			}
		} catch (\Exception $e) {
			Log::error($e);
			return response()->json(['error' => $e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}


	public function dailyLogConditionUpdate(Request $request, $id, $logId)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('projects.dailylog.none') || $user->hasPermissionTo('projects.dailylog.read-only')) {
				return response()->json(['error' => 'You don\'t have permission to update daily log condition'], Response::HTTP_FORBIDDEN);
			}

			$updatedCondition = $this->dailyLogService->handleUpdateDailyLogCondition($request, $logId);

			return response()->json([
				'message' => 'Daily log condition updated successfully.',
				'data'    => $updatedCondition
			], Response::HTTP_OK);

		} catch (\Exception $e) {
			Log::error($e);
			return response()->json(['error' => $e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

}
