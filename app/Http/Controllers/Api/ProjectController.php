<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\ProjectService;
use Illuminate\Support\Facades\Log;

class ProjectController extends Controller
{
	protected ProjectService $projectService;

	public function __construct(ProjectService $projectService)
	{
		$this->projectService = $projectService;
	}

	public function store(Request $request)
	{
		try {
			$this->projectService->handleAddProject($request);
			return response()->json(['success' => 'Project created successfully']);
		} catch (\Exception $e) {
			Log::error($e);
			return response()->json(['error' => $e->getMessage()]);
		}
	}

	public function getAllProject(Request $request)
	{
		try {
			$param = $request->all() ? $request : ['limit' => '0-10'];
			$project = $this->projectService->handleGetAllProject($param);
			return response()->json([
				'message' => 'success',
				'status' => true,
				'data' => $project,
			]);
		} catch (\Exception $e) {
			Log::error($e);
			return response()->json(['error' => $e->getMessage()]);
		}
	}
}
