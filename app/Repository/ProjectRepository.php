<?php

namespace App\Repository;

use App\Models\DailyLog;
use App\Helpers\ActivityLogger;
use App\Models\DailyLogDelay;
use App\Models\Equipment;
use App\Models\Equipments;
use App\Models\Project;
use App\Models\ProjectLocation;
use App\Models\DailyLogWeather;
use App\Models\ProjectAssignment;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ProjectRepository
{
	public function create($validatedData)
	{
		DB::beginTransaction();
		$userId = Auth::user()->id;
		try {
			$project = new Project();
			$project->project_id = str_replace(' ', '_', $validatedData['projectId']);
			$project->project_name = $validatedData['projectName'];
			$project->status = strtolower($validatedData['projectStatus']);
			$project->customer_id = $validatedData['customer'];
			$project->type = $validatedData['projectType'];
			$project->project_value = $validatedData['projectValue'];
			$project->start_date = $validatedData['startDate'] ?? null;
			$project->end_date = $validatedData['endDate'] ?? null;
			$project->dynamic_values = $validatedData['dynamic_values'] ?? null;
			$project->currency_id = $validatedData['currency_id'];
			$project->created_by = $userId;
			$project->updated_by = $userId;
			$project->save();

			DB::commit();
			return $project;
		} catch (\Exception $e) {
			DB::rollBack();
			Log::error($e->getMessage());
			throw $e;
		}
	}
	public function addProjectLocation($data, $id)
	{
		DB::beginTransaction();
		try {
			$projectLocation = new ProjectLocation();
			$projectLocation->project_id = $id;
			$projectLocation->location = $data['location'] ?? null;
			$projectLocation->city = $data['city'] ?? null;
			$projectLocation->state = $data['state'] ?? null;
			$projectLocation->country = $data['country'] ?? null;
			$projectLocation->lat = $data['lat'] ?? null;
			$projectLocation->lng = $data['lng'] ?? null;
			$projectLocation->save();
			DB::commit();
			return $projectLocation;
		} catch (\Exception $e) {
			DB::rollBack();
			Log::error($e->getMessage());
			throw $e;
		}
	}

	public function updateProjectSiteLocation($id, $locationData)
	{
		DB::beginTransaction();
		try {
			ProjectLocation::where('id', $id)->update($locationData);
			DB::commit();
		} catch (\Exception $e) {
			DB::rollBack();
			Log::error($e->getMessage());
			throw $e;
		}
	}

	public function bulkInsertProjectLocation($projectLocations)
	{
		DB::beginTransaction();
		try {
			ProjectLocation::insert($projectLocations);
			DB::commit();
		} catch (\Exception $e) {
			DB::rollBack();
			Log::error($e->getMessage());
			throw $e;
		}
	}

	public function getAll($start, $limit)
	{
		$user = Auth::user();
		$query = Project::with(['customer:id,name', 'creator:id,name'])
			->offset($start)
			->limit($limit)
			->orderBy('created_at', 'desc');
		if ($user->hasPermissionTo('projects.own-data')) {
			return $query->where('created_by', $user->id)->get();
		}
		return $query->get();
	}

	public function getById($id)
	{
		return Project::with([
			'projectLocations',
			'customer',
			'users.company',
			'documentProjectFolder.file',
			'currency',
			'projectSurvey',
		])->where('project_id', $id)->first();
	}

	public function getProjectLocations($id)
	{
		return ProjectLocation::where('project_id', $id)->get();
	}

	public function deleteProjectLocations($ids)
	{
		DB::beginTransaction();
		try {
			ProjectLocation::whereIn('id', $ids)->delete();
			DB::commit();
		} catch (\Exception $e) {
			DB::rollBack();
			Log::error($e->getMessage());
			throw $e;
		}
	}

	public function findProject($id)
	{
		return Project::findOrFail($id);
	}

	public function assignUser($userIds, $project)
	{
		$now = now();
		// Process each user ID individually to prevent duplicates
		foreach ($userIds as $userId) {
			// Check if this assignment already exists
			$exists = ProjectAssignment::where('project_id', $project->id)->where('user_id', $userId)->exists();

			// Only create the assignment if it doesn't already exist
			if (!$exists) {
				ProjectAssignment::create([
					'project_id' => $project->id,
					'user_id' => $userId,
					'created_at' => $now,
					'updated_at' => $now,
				]);
			}
		}

		return $project;
	}
	public function removeUser($userIds, $project)
	{
		$project->users()->detach($userIds);
		return $project;
	}

	public function assignRole($roleChanges, $project)
	{
		// Get all user IDs from role changes
		$userIds = array_column($roleChanges, 'userId');

		// Eager load all users in a single query
		$users = $project->users()->whereIn('user_id', $userIds)->get()->keyBy('id');

		// Get role repository once
		$roleRepository = app(RoleRepository::class);

		// Get all role IDs
		$roleIds = array_unique(array_column($roleChanges, 'roleId'));

		// Fetch all needed roles in one query
		$roles = collect($roleRepository->findAllRoles())->whereIn('id', $roleIds)->keyBy('id');

		// Process role changes in batches
		foreach (array_chunk($roleChanges, 100) as $batch) {
			foreach ($batch as $roleChange) {
				$user = $users->get($roleChange['userId']);
				$role = $roles->get($roleChange['roleId']);

				if ($user && $role) {
					$user->syncRoles([$role->name]);
				}
			}
		}

		return $project;
	}

	public function findDailyLog($projectId, $date)
	{
		return DailyLog::where('project_id', $projectId)->where('date', $date)->first();
	}
	public function createDailyLog($validatedData)
	{
		// Add debug logging to check authentication status
		if (!Auth::check()) {
			Log::error('User not authenticated when creating daily log');
		}

		$userId = Auth::id();
		if (!$userId) {
			Log::error('Unable to get user ID when creating daily log');
		}
		return DailyLog::create([
			'project_id' => $validatedData['projectId'],
			'supervisor_id' => $validatedData['supervisorId'],
			'arrival_date' => $validatedData['arrivalDate'],
			'arrival_time' => $validatedData['arrivalTime'],
			'created_by' => $userId,
			'updated_by' => $userId,
		]);
	}
	public function getDailyLogs($projectId)
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.own-data')) {
			return DailyLog::where('project_id', $projectId)
				->with(['supervisor:id,name', 'project:id,project_name'])
				->orderBy('created_at', 'desc')
				->where('created_by', $user->id)
				->get();
		}
		return DailyLog::where('project_id', $projectId)
			->with(['supervisor:id,name', 'project:id,project_name'])
			->orderBy('created_at', 'desc')
			->get();
	}

	public function update($id, $validatedData)
	{
		$project = $this->findProject($id);
		$project->project_id = str_replace(' ', '_', $validatedData['projectId']);
		$project->project_name = $validatedData['projectName'];
		$project->status = strtolower($validatedData['projectStatus']);
		$project->type = $validatedData['projectType'];
		$project->project_value = $validatedData['projectValue'];
		$project->customer_id = $validatedData['customer'];
		$project->start_date = $validatedData['startDate'] ?? null;
		$project->end_date = $validatedData['endDate'] ?? null;
		$project->dynamic_values = $validatedData['dynamic_values'] ?? null;
		$project->currency_id = $validatedData['currency_id'];
		$this->updateProjectLocation($id, $validatedData);
		$project->save();
		return $project;
	}

	private function updateProjectLocation($id, $validatedData)
	{
		try {
			$projectLocation = ProjectLocation::findOrFail($id);
			$projectLocation->location = $validatedData['location'];
			$projectLocation->city = $validatedData['city'];
			$projectLocation->state = $validatedData['state'];
			$projectLocation->country = $validatedData['country'];
			$projectLocation->save();
			return $projectLocation;
		} catch (\Exception $e) {
			Log::error('Error updating project location: ' . $e->getMessage());
			return null;
		}
	}
	public function getDailyLogById($id)
	{
		return DailyLog::with(['creator:id,name', 'dailyLogCondition'])->findOrFail($id);
	}
	public function getActiveProjects()
	{
		return Project::where('status', '!=', 'completed')->get();
	}

	public function getUsersByProjectId($id)
	{
		$users = ProjectAssignment::where('project_id', $id)->get();
		$users = User::whereIn('id', $users->pluck('user_id'))->get();
		return $users;
	}

	public function getEquipmentByLogId($id, $logId, $start, $limit)
	{
		return Equipments::where('project_id', $id)
			->where('daily_log_id', $logId)
			->offset($start)
			->limit($limit)
			->get();
	}

	public function delete($id)
	{
		$project = Project::findOrFail($id);
		ActivityLogger::log(
			module: 'project',
			action: 'deleted',
			recordId: $project->id,
			description: "Deleted Project {$project->project_name}",
			changes: [
				'before' => $project,
				'after'  => null,
			]
		);
		$project->delete();
		return $project;
	}

	public function getProjectWithAllDetails($id)
	{
		return Project::where('id', $id)
			->with(['projectLocation', 'customer'])
			->first();
	}

	public function findAllProjectsCount()
	{
		return Project::where('status', '!=', 'completed')->count();
	}

	public function findAllProjectStatus()
	{

		$counts = Project::select('status', DB::raw('count(*) as count'))
			->whereIn('status', ['on_going', 'bidding', 'on_hold', 'completed', 'others'])
			->groupBy('status')
			->pluck('count', 'status')
			->toArray();

		return collect([
			'on_going' => 'On Going',
			'bidding' => 'Bidding',
			'on_hold' => 'On Hold',
			'completed' => 'Completed',
			'others' => 'Others',
		])
			->map(function ($name, $status) use ($counts) {
				return [
					'name' => $name,
					'total' => $counts[$status] ?? 0,
				];
			})
			->values()
			->toArray();
	}

	public function findAllProjectUserCount($projectId = null)
	{
		$query = ProjectAssignment::Query();
		if ($projectId) {
			$query->where('project_id', $projectId);
		}
		return $query->pluck('user_id');
	}

	public function findRecentTeamMembers($projectId)
	{
		return ProjectAssignment::where('project_id', $projectId)->with('user:id,name')->latest('created_at')->take(3)->get();
	}

	public function getProjectById($id)
	{
		return Project::where('id', $id)->first();
	}
}
