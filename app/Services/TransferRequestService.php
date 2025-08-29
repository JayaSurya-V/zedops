<?php

namespace App\Services;

use App\Http\Resources\TransferRequestResource;
use App\Repository\TransferRequestRepository;
use App\Services\RequestConfigService;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class TransferRequestService
{
	protected $transferRequestRepository;
	protected $requestConfigService;
	public function __construct(TransferRequestRepository $transferRequestRepository, RequestConfigService $requestConfigService)
	{
		$this->transferRequestRepository = $transferRequestRepository;
		$this->requestConfigService = $requestConfigService;
	}

	public function handleGetAllTransferRequests($params)
	{
		[$start, $end] = explode('-', $params['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$trRequests = $this->transferRequestRepository->getAll($start, $limit, $params);
		return TransferRequestResource::collection($trRequests);
	}

	public function handleGetTransferRequestCount()
	{
		return $this->transferRequestRepository->getTransferRequestCount();
	}
	public function handleStoreTransferRequest($request)
	{
		$rules = [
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
			'items.*.notes' => 'nullable|string'
		];

		if ($request->input('status') !== 'Draft') {
			$rules['title'] = 'required|string|max:255';
			$rules['project_id'] = 'required|exists:projects,id';
			$rules['assignee_id'] = 'required|array';
			$rules['assignee_id.*'] = 'exists:users,id';
			$rules['items'] = 'required|array';
			$rules['items.*.material_id'] = 'required_with:items|exists:master_materials,id';
			$rules['items.*.required_qty'] = 'required_with:items|numeric|min:0';
			$rules['items.*.specifications'] = 'nullable|string';
			$rules['items.*.notes'] = 'nullable|string';
		}

		$validator = $request->validate($rules, [
			'project_id.exists' => 'The selected project is invalid.',
			'source_project_id.exists' => 'The selected source project is invalid.',
			'items.*.material_id.exists' => 'The selected material is invalid.',
			'assignee_id.*.exists' => 'The selected assignee is invalid.',
			'items.*.required_qty.min' => 'The required quantity must be at least 1.',
			'items.*.required_qty.required_with' => 'The item quantity is required.',
		]);
		$user = Auth::user();
		$validator['created_by'] = $user->id;
		$validator['updated_by'] = $user->id;
		$validator['assignee_id'] = json_encode($validator['assignee_id']) ?? '[]';
		$transferRequestCount = $this->handleGetTransferRequestCount();
		$transferRequestCount++;
		$validator['request_id'] = $this->requestConfigService->generateRequestNumber('transfer_request', $transferRequestCount);

		return $this->transferRequestRepository->store($validator);
	}

	public function handleGetTransferRequestById($id)
	{
		$transferRequest = $this->transferRequestRepository->findById($id);
		return new TransferRequestResource($transferRequest);
	}

	public function handleUpdateTransferRequest($request, $id)
	{
		$rules = [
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

		if ($request->input('status') !== 'Draft') {
			$rules['title'] = 'sometimes|required|string|max:255';
			$rules['project_id'] = 'sometimes|required|exists:projects,id';
			$rules['assignee_id'] = 'sometimes|required|array';
			$rules['assignee_id.*'] = 'exists:users,id';
			$rules['items'] = 'sometimes|required|array';
		}

		$validatedData = $request->validate($rules, [
			'project_id.exists' => 'The selected project is invalid.',
			'source_project_id.exists' => 'The selected source project is invalid.',
			'items.*.material_id.exists' => 'The selected material is invalid.',
			'assignee_id.*.exists' => 'The selected assignee is invalid.',
			'items.*.required_qty.min' => 'The required quantity must be at least 1.',
			'items.*.required_qty.required_with' => 'The item quantity is required.',
		]);
		$user = Auth::user();
		$validatedData['assignee_id'] = json_encode($validatedData['assignee_id']) ?? '[]';
		$validatedData['updated_by'] = $user->id;
		return $this->transferRequestRepository->update($id, $validatedData);
	}

	public function handleDeleteTransferRequest($id)
	{
		return $this->transferRequestRepository->delete($id);
	}
}
