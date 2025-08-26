<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\InspectionService;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class InspectionController extends Controller {
	private $inspectionService;
	public function __construct(InspectionService $inspectionService) {
		$this->inspectionService = $inspectionService;
	}

	public function index(Request $request) {
		/** @var \App\Models\User $user */
		try {
			$user = Auth::user();

			if ($user->hasPermissionTo('inspection.none')) {
				return response()->json(
					[
						'success' => false,
						'message' => 'You do not have permission to access this page.',
					],
					Response::HTTP_FORBIDDEN,
				);
			}

			$param = $request->all() ? $request->all() : ['limit' => '0-10'];

			$inspection = $this->inspectionService->handleGetAllInspection($param);

			return response()->json(
				[
					'success' => true,
					'data' => $inspection,
				],
				Response::HTTP_OK,
			);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(
				[
					'success' => false,
					'message' => $e->getMessage(),
				],
				Response::HTTP_INTERNAL_SERVER_ERROR,
			);
		}
	}

	public function create(Request $request, $formId) {
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return response()->json(
				[
					'success' => false,
					'message' => 'You do not have permission to access this page.',
				],
				Response::HTTP_FORBIDDEN,
			);
		}
		$formFields = $this->inspectionService->handleGetInspectionFormTemplate($formId, $request->project_id);
		return response()->json(
			[
				'formFields' => $formFields,
			],
			Response::HTTP_OK,
		);
	}

	public function storeInspection(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return response()->json(
				[
					'success' => false,
					'message' => 'You do not have permission to access this page.',
				],
				Response::HTTP_FORBIDDEN,
			);
		}
		try {
			$this->inspectionService->handleStoreInspection($request);
			return response()->json([
				'success' => true,
				'message' => 'Inspection created successfully',
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

	public function editInspection(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return response()->json(
				[
					'success' => false,
					'message' => 'You do not have permission to access this page.',
				],
				Response::HTTP_FORBIDDEN,
			);
		}
		try {
			$inspection = $this->inspectionService->handleGetInspection($id);
			return response()->json([
				'success' => true,
				'data' => $inspection,
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}

	public function updateInspection(Request $request, $id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return response()->json(
				[
					'success' => false,
					'message' => 'You do not have permission to access this page.',
				],
				Response::HTTP_FORBIDDEN,
			);
		}
		$updatedInspection = $this->inspectionService->handleUpdateInspection($request, $id);
		return response()->json([
			'success' => true,
			'message' => 'Inspection updated successfully',
			'data'    => $updatedInspection,
		], Response::HTTP_OK);
	}

	public function deleteInspection(Request $request, $id)
	{
		try {
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('inspection.none')) {
			return response()->json(
				[
					'success' => false,
					'message' => 'You do not have permission to access this page.',
				],
				Response::HTTP_FORBIDDEN,
			);
		}
		$this->inspectionService->handleDeleteInspection($id);
		return response()->json([
			'success' => true,
			'message' => 'Inspection deleted successfully',
		], Response::HTTP_OK);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			], Response::HTTP_INTERNAL_SERVER_ERROR);
		}
	}
	public function getInspectionByDailyLogId(Request $request, $dailyLogId) {
		try {
			$inspection = $this->inspectionService->handleGetInspectionByDailyLogId($dailyLogId);
			return response()->json(
				[
					'success' => true,
					'data' => $inspection,
				],
				Response::HTTP_OK,
			);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(
				[
					'success' => false,
					'message' => $e->getMessage(),
				],
				Response::HTTP_INTERNAL_SERVER_ERROR,
			);
		}
	}
}
