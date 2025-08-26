<?php

namespace App\Services;

use App\Http\Resources\PurchaseRequestResource;
use App\Repository\PurchaseRequestRepository;
use App\Repository\RequestConfigRepository;
use Exception;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class PurchaseRequestService
{

	private $purchaseRequestRepository;
	private $requestConfigService;

	public function __construct(PurchaseRequestRepository $purchaseRequestRepository, RequestConfigService $requestConfigService)
	{
		$this->purchaseRequestRepository = $purchaseRequestRepository;
		$this->requestConfigService = $requestConfigService;
	}

	public function handleGetAllPurchaseRequests($param)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$prRequests = $this->purchaseRequestRepository->getAll($start, $limit, $param);
		return PurchaseRequestResource::collection($prRequests);
	}

	public function getTotalPurchaseRequestsCount()
	{
		return $this->purchaseRequestRepository->getTotalPurchaseRequestsCount();
	}

	public function handleStorePurchaseRequest($request)
	{
		$rules = [
			'request_id' => 'nullable|string|unique:purchase_requests,request_id',
			'title' => 'nullable|string|max:255',
			'project_id' => 'nullable|exists:projects,id',
			'assignee_id' => 'nullable|array',
			'assignee_id.*' => 'exists:users,id',
			'due_date' => 'nullable|string',
			'priority' => 'nullable|in:Low,Medium,High',
			'delivery_location' => 'nullable|string',
			'description' => 'nullable|string',
			'status' => 'nullable|in:Draft,Open,Pending,Approved,Rejected,Completed',
			'source_project_id' => 'nullable|exists:projects,id',
			'source_location' => 'nullable|string',
			'items' => 'nullable|array',
			'items.*.material_id' => 'required_with:items|exists:master_materials,id',
			'items.*.required_qty' => 'nullable:items|numeric|min:0',
			'items.*.specifications' => 'nullable|string',
			'items.*.notes' => 'nullable|string',
			'material_request_id' => 'nullable|exists:material_requests,id',
		];

		if ($request->input('status') !== 'Draft') {
			$rules['request_id'] = 'required|string|unique:purchase_requests,request_id';
			$rules['title'] = 'required|string|max:255';
			$rules['project_id'] = 'required|exists:projects,id';
			$rules['assignee_id'] = 'required|array';
			$rules['assignee_id.*'] = 'exists:users,id';
			$rules['items'] = 'required|array';
			$rules['items.*.material_id'] = 'required_with:items|exists:master_materials,id';
			$rules['items.*.required_qty'] = 'required_with:items|numeric|min:0';
			$rules['items.*.specifications'] = 'nullable|string';
			$rules['items.*.notes'] = 'nullable|string';
			$rules['material_request_id'] = 'nullable|exists:material_requests,id';
		}

		$validatedData = $request->validate($rules, [
			'project_id.exists' => 'The selected project is invalid.',
			'source_project_id.exists' => 'The selected source project is invalid.',
			'items.*.material_id.exists' => 'The selected material is invalid.',
			'material_request_id.exists' => 'The selected material request is invalid.',
			'items.*.required_qty.required_with' => 'The item quantity is required.',
		]);
		$user = Auth::user();
		$validatedData['assignee_id'] = json_encode($validatedData['assignee_id']) ?? '[]';
		$validatedData['created_by'] = $user->id;
		$validatedData['updated_by'] = $user->id;
		$purchaseRequestCount = $this->handleGetPurchaseRequestCount();
		$purchaseRequestCount++;
		$validatedData['request_id'] = $this->requestConfigService->generateRequestNumber('purchase_request');

		$this->purchaseRequestRepository->create($validatedData);
	}

	public function handleGetPurchaseRequestById($id)
	{
		$purchaseRequest = $this->purchaseRequestRepository->find($id);
		if (!$purchaseRequest) {
			throw new Exception('Purchase request not found.');
		}
		return new PurchaseRequestResource($purchaseRequest);
	}

	public function handleUpdatePurchaseRequest($request, $id)
	{
		$rules = [
			'request_id' => 'sometimes|nullable|string|unique:purchase_requests,request_id,' . $id,
			'title' => 'sometimes|nullable|string|max:255',
			'project_id' => 'sometimes|nullable|exists:projects,id',
			'due_date' => 'nullable|date',
			'priority' => 'nullable|in:Low,Medium,High',
			'assignee_id' => 'nullable|array',
			'assignee_id.*' => 'exists:users,id',
			'delivery_location' => 'nullable|string',
			'description' => 'nullable|string',
			'status' => 'nullable|in:Draft,Pending,Approved,Rejected,Completed',
			'source_project_id' => 'sometimes|nullable|exists:projects,id',
			'source_location' => 'sometimes|nullable|string',
			'items' => 'sometimes|nullable|array',
			'items.*.material_id' => 'sometimes|required_with:items|exists:master_materials,id',
			'items.*.required_qty' => 'sometimes|nullable:items|numeric|min:0',
			'items.*.specifications' => 'sometimes|nullable|string',
			'items.*.notes' => 'sometimes|nullable|string',
		];

		if ($request->input('status') && $request->input('status') !== 'Draft') {
			$rules['request_id'] = 'sometimes|required|string|unique:purchase_requests,request_id,' . $id;
			$rules['title'] = 'sometimes|required|string|max:255';
			$rules['project_id'] = 'sometimes|required|exists:projects,id';
			$rules['assignee_id'] = 'sometimes|required|array';
			$rules['assignee_id.*'] = 'exists:users,id';
			$rules['items'] = 'sometimes|required|array';
			$rules['items.*.material_id'] = 'required_with:items|exists:master_materials,id';
			$rules['items.*.required_qty'] = 'required_with:items|numeric|min:0';
			$rules['items.*.specifications'] = 'nullable|string';
			$rules['items.*.notes'] = 'nullable|string';
		}

		$validatedData = $request->validate($rules, [
			'project_id.exists' => 'The selected project is invalid.',
			'source_project_id.exists' => 'The selected source project is invalid.',
			'items.*.material_id.exists' => 'The selected material is invalid.',
			'material_request_id.exists' => 'The selected material request is invalid.',
			'assignee_id.*.exists' => 'The selected assignee is invalid.',
			'items.*.required_qty.required_with' => 'The item quantity is required.',
		]);
		$user = Auth::user();
		$validatedData['updated_by'] = $user->id;
		$validatedData['assignee_id'] = json_encode($validatedData['assignee_id']) ?? '[]';
		return $this->purchaseRequestRepository->update($id, $validatedData);
	}

	public function handleDeletePurchaseRequest($id)
	{
		return $this->purchaseRequestRepository->delete($id);
	}

	public function handleGetPurchaseRequestCount()
	{
		return $this->purchaseRequestRepository->getCount();
	}
}
