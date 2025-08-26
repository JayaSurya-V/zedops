<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\CorrespondenceService;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class CorrespondenceController extends Controller
{
	protected $correspondenceService;
	public function __construct(CorrespondenceService $correspondenceService)
	{
		$this->correspondenceService = $correspondenceService;
	}

	public function storeCustomRequestType(Request $request)
	{
		try {
			$res = $this->correspondenceService->handleStoreCustomRequestType($request);
			return response()->json([
				'success' => true,
				'message' => 'Custom request type added successfully',
				'id' => $res->request_id,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
		}
	}

	public function updateCustomRequestType(Request $request)
	{
		try {
			$this->correspondenceService->handleUpdateCustomRequestType($request);
			return redirect()->back()->with('success', 'Custom request type updated successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteRequestType($id)
	{
		try {
			$this->correspondenceService->handleDeleteCustomRequestType($id);
			return redirect()->back()->with('success', 'Custom request type deleted successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->with($e->getMessage());
		}
	}

	public function assignProject(Request $request)
	{
		try {
			$this->correspondenceService->handleAssignProject($request);
			return redirect()->back()->with('success', 'Request type template created successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function projectRequestTemplate(Request $request, $projectId)
	{
		try {
			$param = $request->all() ?? 'limit=0-4';
			$res = $this->correspondenceService->handleGetProjectRequestTemplate($projectId, $param);
			return response()->json([
				'success' => true,
				'all_request_template' => $res,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
		}
	}

	public function requests()
	{
		return Inertia::render('SupplyChain/Requests/RequestDashboardPage');
	}

	public function allRequests(Request $request)
	{
		try {
			$param = $request->all() ?? 'limit=0-10';
			$res = $this->correspondenceService->handleGetAllRequests($param);
			return response()->json([
				'success' => true,
				'requests' => $res,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
		}
	}

	public function allRequestsByProject(Request $request, $projectId)
	{
		try {
			$param = $request->all() ?? 'limit=0-5';
			$res = $this->correspondenceService->handleGetAllRequestsByProject($projectId, $param);
			return response()->json([
				'success' => true,
				'requests' => $res,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
		}
	}

	public function createRequest(Request $request, $id)
	{
		$requestTemplate = $this->correspondenceService->getRequestTemplate($id);
		return Inertia::render('SupplyChain/Requests/CreateRequestPage', [
			'requestTemplate' => $requestTemplate,
			'projectId' => $request->query('projectId'),
		]);
	}

	public function draftRequest(Request $request, $id)
	{
		$requestTemplate = $this->correspondenceService->getRequestById($id);
		$projectId = $requestTemplate['projectId'];
		return Inertia::render('SupplyChain/Requests/CreateRequestPage', [
			'request' => $requestTemplate,
			'projectId' => $projectId,
		]);
	}

	public function editRequest(Request $request, $id)
	{
		$requestTemplate = $this->correspondenceService->getRequestById($id);
		$projectId = $requestTemplate['projectId'];
		return Inertia::render('SupplyChain/Requests/CreateRequestPage', [
			'request' => $requestTemplate,
			'projectId' => $projectId,
		]);
	}

	public function viewRequest($id)
	{
		try {
			$res = $this->correspondenceService->handleGetRequestById($id);
			return Inertia::render('SupplyChain/Requests/ViewRequestPage', [
				'request' => $res,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function storeRequest(Request $request)
	{
		try {
			$this->correspondenceService->handleStoreRequest($request);
			return redirect()->back()->with('success', 'Request created successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateRequest(Request $request, $id)
	{
		try {
			$this->correspondenceService->handleUpdateRequest($request, $id);
			return redirect()->back()->with('success', 'Request updated successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function storeComment(Request $request)
	{
		try {
			$this->correspondenceService->handleStoreComment($request);
			return redirect()->back()->with('success', 'Comment added successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function getComments($requestId)
	{
		try {
			$res = $this->correspondenceService->handleGetComments($requestId);
			return response()->json([
				'success' => true,
				'comments' => $res,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
		}
	}

	public function updateComment(Request $request, $id)
	{
		try {
			$this->correspondenceService->handleUpdateComment($request, $id);
			return redirect()->back()->with('success', 'Comment updated successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteComment($id)
	{
		try {
			$this->correspondenceService->handleDeleteComment($id);
			return redirect()->back()->with('success', 'Comment deleted successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateStatus(Request $request, $id)
	{
		try {
			$this->correspondenceService->handleUpdateStatus($request, $id);
			return redirect()->back()->with('success', 'Status updated successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function allRequestType(Request $request)
	{
		try {
			$res = $this->correspondenceService->handleGetAllRequestType();
			return response()->json([
				'success' => true,
				'request_types' => $res,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
		}
	}

	public function createRequestType(Request $request)
	{
		try {
			$this->correspondenceService->handleStoreRequestType($request);
			return redirect()->back()->with('success', 'Request type created successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
}
