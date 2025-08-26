<?php

namespace App\Services;

use App\Http\Resources\MaterialRequestResources;
use App\Repository\MaterialRequestRepository;
use App\Services\RequestConfigService;
use Exception;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class MaterialRequestService
{
	private $materialRequestRepository;
	private $requestConfigService;

	public function __construct(MaterialRequestRepository $materialRequestRepository, RequestConfigService $requestConfigService)
	{
		$this->materialRequestRepository = $materialRequestRepository;
		$this->requestConfigService = $requestConfigService;
	}

	public function handleGetAllMaterialRequests($param)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$materialRequests = $this->materialRequestRepository->getAll($start, $limit, $param);
		return MaterialRequestResources::collection($materialRequests);
	}

	public function handleGetMaterialRequestCount()
	{
		return $this->materialRequestRepository->getMaterialRequestCount();
	}
	public function handleStoreMaterialRequest($request)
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
			'source_project_id' => 'required_if:type,Transfer Request|nullable|exists:projects,id',
			'source_location' => 'required_if:type,Transfer Request|nullable|string',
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

		$validatedData = $request->validate($rules, [
			'project_id.exists' => 'The selected project is invalid.',
			'source_project_id.exists' => 'The selected source project is invalid.',
			'items.*.material_id.exists' => 'The selected material is invalid.',
			'assignee_id.*.exists' => 'The selected assignee is invalid.',
			'items.*.required_qty.min' => 'The required quantity must be at least 1.',
			'items.*.required_qty.required_with' => 'The item quantity is required.',
		]);
		$user = Auth::user();
		$validatedData['created_by'] = $user->id;
		$validatedData['updated_by'] = $user->id;
		$validatedData['assignee_id'] = json_encode($validatedData['assignee_id']) ?? '[]';
		$materialRequestCount = $this->handleGetMaterialRequestCount();
		$materialRequestCount++;
		$validatedData['request_id'] = $this->requestConfigService->generateRequestNumber('material_request', $materialRequestCount);
		$this->materialRequestRepository->create($validatedData);
	}

	public function handleGetMaterialRequestById($id)
	{
		$materialRequest = $this->materialRequestRepository->find($id);
		if (!$materialRequest) {
			throw new Exception('Material request not found.');
		}
		return new MaterialRequestResources($materialRequest);
	}

	public function handleUpdateMaterialRequest($request, $id)
	{
		$rules = [
			'request_id' => 'sometimes|nullable|string|unique:material_requests,request_id,' . $id,
			'title' => 'sometimes|nullable|string|max:255',
			'project_id' => 'sometimes|nullable|exists:projects,id',
			'due_date' => 'nullable|date',
			'priority' => 'nullable|in:Low,Medium,High',
			'assignee_id' => 'nullable|array',
			'assignee_id.*' => 'exists:users,id',
			'delivery_location' => 'nullable|string',
			'description' => 'nullable|string',
			'status' => 'nullable|in:Draft,Pending,Approved,Rejected,Completed',
			'source_project_id' => 'sometimes|required_if:type,Transfer Request|nullable|exists:projects,id',
			'source_location' => 'sometimes|required_if:type,Transfer Request|nullable|string',
			'items' => 'sometimes|nullable|array',
			'items.*.material_id' => 'sometimes|required_with:items|exists:master_materials,id',
			'items.*.required_qty' => 'sometimes|nullable:items|numeric|min:0',
			'items.*.specifications' => 'sometimes|nullable|string',
			'items.*.notes' => 'sometimes|nullable|string',
		];

		if ($request->input('status') && $request->input('status') !== 'Draft') {
			$rules['request_id'] = 'sometimes|required|string|unique:material_requests,request_id,' . $id;
			$rules['title'] = 'sometimes|required|string|max:255';
			$rules['project_id'] = 'sometimes|required|exists:projects,id';
			$rules['assignee_id'] = 'sometimes|required|array';
			$rules['assignee_id.*'] = 'exists:users,id';
			$rules['items'] = 'sometimes|required|array';
		}

		$validatedData = $request->validate($rules, [
			'prefix.required' => 'The prefix is required.',
			'serial_no.required' => 'The serial number is required.',
			'project_id.exists' => 'The selected project is invalid.',
			'source_project_id.exists' => 'The selected source project is invalid.',
			'items.*.material_id.exists' => 'The selected material is invalid.',
			'material_request_id.exists' => 'The selected material request is invalid.',
			'assignee_id.*.exists' => 'The selected assignee is invalid.',
			'items.*.required_qty.required_with' => 'The item quantity is required.',
		]);
		$validatedData['assignee_id'] = json_encode($validatedData['assignee_id']) ?? '[]';
		return $this->materialRequestRepository->update($id, $validatedData);
	}

	public function handleDeleteMaterialRequest($id)
	{
		return $this->materialRequestRepository->delete($id);
	}
}
