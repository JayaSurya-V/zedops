<?php

namespace App\Repository;

use App\Models\RequestTemplate;
use App\Models\RequestProjectPivot;
use App\Models\Request;
use App\Models\RequestComment;
use App\Models\RequestType;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class CorrespondenceRepository
{
	public function handleGetRequestTypes($start, $limit)
	{
		$query = RequestTemplate::with('RequestTemplateProjects', 'requestType')
			->orderByDesc('created_at')
			->offset($start)
			->limit($limit);
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('request_type_template.own-data')) {
			$query->where('created_by', $user->id);
		}
		return $query->get();
	}

	public function storeRequestTemplate($data)
	{
		return RequestTemplate::create($data);
	}

	public function handleGetRequestTypeFieldSets($id)
	{
		return RequestTemplate::with('RequestTemplateProjects', 'requestType')
			->where('request_id', $id)
			->select('id', 'request_id', 'name', 'number_prefix', 'dynamic_section_fields', 'request_type_id')
			->first();
	}

	public function handleUpdateRequestType($id, $data)
	{
		return RequestTemplate::where('request_id', $id)->update($data);
	}

	public function handleDeleteRequestType($id)
	{
		return RequestTemplate::where('id', $id)->delete();
	}

	public function assignProject($validatedData)
	{
		$projectIds = $validatedData['selectedProject'];
		if (count($projectIds) === 0) {
			RequestProjectPivot::where('request_template_id', $validatedData['selectedTemplateId'])->delete();
		} else {
			$existingProjects = RequestProjectPivot::where('request_template_id', $validatedData['selectedTemplateId'])
				->pluck('project_id')
				->toArray();
			$projectIdsToAdd = array_diff($projectIds, $existingProjects);
			$projectIdsToRemove = array_diff($existingProjects, $projectIds);
			$rows = [];
			foreach ($projectIdsToAdd as $projectId) {
				$rows[] = [
					'project_id' => $projectId,
					'request_template_id' => $validatedData['selectedTemplateId'],
					'created_by' => $validatedData['created_by'],
					'updated_by' => $validatedData['created_by'],
				];
			}
			foreach ($projectIdsToRemove as $projectId) {
				RequestProjectPivot::where('request_template_id', $validatedData['selectedTemplateId'])
					->where('project_id', $projectId)
					->delete();
			}
			RequestProjectPivot::insert($rows);
		}
	}

	public function getProjectRequestTemplate($projectId, $start, $limit)
	{
		return RequestProjectPivot::with('requestTemplates')
			->orderByDesc('created_at')
			->where('project_id', $projectId)
			->offset($start)
			->limit($limit)
			->get();
	}

	public function getAllRequestsByProject($projectId, $status, $start, $limit)
	{
		$query = Request::with('creator', 'updater', 'project')
			->orderByDesc('created_at')
			->where('project_id', $projectId);
		if ($status) {
			$query->where('status', $status);
		}
		return $query->offset($start)->limit($limit)->get();
	}

	public function getTemplate($id)
	{
		return RequestTemplate::with('RequestTemplateProjects', 'creator', 'updater')->where('id', $id)->first();
	}

	public function handleStoreRequest($data)
	{
		return Request::create($data);
	}

	public function handleUpdateRequest($id, $data)
	{
		return Request::where('id', $id)->update($data);
	}

	public function handleGetAllRequests($start, $limit)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		$query = Request::with('creator', 'updater', 'project')
			->orderByDesc('created_at')
			->offset($start)
			->limit($limit);
		if ($user->hasPermissionTo('request_dashboard.own-data')) {
			$query->where('created_by', $user->id);
		}
		return $query->get();
	}

	public function handleGetOpenMaterialRequests($start, $limit, $type, $materialRequestTypeId)
	{

		$query = Request::with('rfq')->orderByDesc('created_at');
		$query->where('request_type_id', $materialRequestTypeId);
		if ($type === 'open' || $type === 'closed' || $type === 'processing') {
			$query->where('status', $type);
		}

		return $query->orderByDesc('created_at')->offset($start)->limit($limit)->get();
	}

	public function handleGetRequestById($id)
	{
		return Request::with('creator', 'updater', 'project')->where('id', $id)->first();
	}

	public function handleStoreComment($data)
	{
		return RequestComment::create($data);
	}

	public function getCommentsByRequestId($requestId)
	{
		return RequestComment::with('creator', 'updater')->where('request_id', $requestId)->get();
	}

	public function getCommentById($id)
	{
		return RequestComment::with('request')->where('id', $id)->first();
	}

	public function handleUpdateComment($data, $id)
	{
		return RequestComment::where('id', $id)->update($data);
	}

	public function handleDeleteComment($id)
	{
		return RequestComment::where('id', $id)->delete();
	}

	public function handleUpdateStatus($id, $data)
	{
		return Request::where('id', $id)->update($data);
	}

	public function getRequest($id)
	{
		return Request::where('id', $id)->first();
	}

	public function handleGetAllRequestType()
	{
		return RequestType::orderByDesc('created_at')->get();
	}

	public function storeRequestType($data)
	{
		return RequestType::create($data);
	}

	public function getMaterialRequestTypeId()
	{
		return RequestType::where('slug', 'material-request')->value('id');
	}
}
