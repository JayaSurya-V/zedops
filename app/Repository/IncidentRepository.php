<?php

namespace App\Repository;

use App\Models\Incident;
use Illuminate\Support\Facades\Auth;

class IncidentRepository
{
	public function createIncident($validatedData)
	{
		$user = Auth::user();
		$validatedData['created_by'] = $user->id;
		$validatedData['updated_by'] = $user->id;
		$incident = Incident::create($validatedData);
		return $incident;
	}

	public function getIncidents($start, $limit,$projectId = null)
	{
		/** @var \App\Models\User $user */

		$user = Auth::user();
		$query = Incident::with(['project:id,project_name', 'creator:id,name'])
			->offset($start)
			->limit($limit)
			->orderBy('created_at', 'desc');
		if ($projectId) {
			$query->where('project_id', $projectId);
		}
		if ($user->hasPermissionTo('incident.own-data')) {
			return $query->where('created_by', $user->id)->get();
		}
		return $query->get();
	}

	public function updateIncident($id, $validatedData)
	{
		$user = Auth::user();
		$validatedData['updated_by'] = $user->id;
		$incident = Incident::findOrFail($id);
		$incident->update($validatedData);
		return $incident;
	}

	public function deleteIncident($id)
	{
		$incident = Incident::findOrFail($id);
		$incident->delete();
		return $incident;
	}

	public function getIncidentById($id)
	{
		return Incident::with(['project:id,project_name,project_id'])->findOrFail($id);
	}

	public function getIncidentByDailyLogDate($date, $projectId = null)
	{
		$query = Incident::with(['creator:id,name'])
			->whereDate('created_at', '=', date('Y-m-d', strtotime($date)));
		if ($projectId) {
			$query->where('project_id', $projectId);
		}
		return $query->get();
	}

	public function findAllIncidentsCount($projectId = null)
	{
		$query = Incident::query();
		if ($projectId) {
			$query->where('project_id', $projectId);
		}
		return $query->count();
	}
}
