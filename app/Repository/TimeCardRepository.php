<?php

namespace App\Repository;

use App\Models\TimeCard;
use App\Models\TimeCardLog;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class TimeCardRepository
{
	public function createTimeCard($data)
	{
		return TimeCard::create($data);
	}

	public function findTimeCardById($id)
	{
		return TimeCard::find($id);
	}

	public function updateTimeCard($data, $timeCard)
	{
		$timeCard->update($data);
		return $timeCard;
	}

	public function findAllTimeCards($search = null, $fromDate = null, $toDate = null)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('time_cards.own-data')) {
			$query = TimeCard::with('project:id,project_name')
				->with('creator:id,name')
				->orderBy('created_at', 'desc')
				->where('created_by', $user->id);
		} else {
			$query = TimeCard::with('project:id,project_name')->with('creator:id,name')->orderBy('created_at', 'desc');
		}

		if ($search) {
			$searchTerms = explode(' ', $search);
			$query->where(function (Builder $q) use ($searchTerms) {
				foreach ($searchTerms as $term) {
					$term = strtolower($term);
					$q->orWhereHas('creator', function ($q) use ($term) {
						$q->where(DB::raw('LOWER(name)'), 'like', "%{$term}%");
					})->orWhereHas('project', function ($q) use ($term) {
						$q->where(DB::raw('LOWER(project_name)'), 'like', "%{$term}%");
					});
				}
			});
		}

		if ($fromDate) {
			$query->whereDate('created_at', '>=', $fromDate);
		}

		if ($toDate) {
			$query->whereDate('created_at', '<=', $toDate);
		}

		return $query->get();
	}

	public function findTimeCardByLogId($projectId, $arrivalDate)
	{
		return TimeCard::with('project:id,project_name')
			->with('creator:id,name')
			->where('project_id', $projectId)
			->whereDate('created_at', $arrivalDate)
			->orderBy('created_at', 'desc')
			->get();
	}

	public function findUserTimeCardForToday($userId, $projectId)
	{
		return TimeCard::with('project:id,project_name')
			->with('creator:id,name')
			->where('created_by', $userId)
			->where('project_id', $projectId)
			->whereDate('created_at', now()->format('Y-m-d'))
			->orderBy('created_at', 'desc')
			->first();
	}

	public function getAllWorkingHours($projectId = null)
	{
		$query = TimeCard::query();
		if ($projectId) {
			$query->where('project_id', $projectId);
		}
		return $query->pluck('total_working_hours')->sum();
	}

	public function findTimeCardByIdAndDate($userId, $date)
	{
		return TimeCard::with('creator:id,name')->where('created_by', $userId)->whereDate('created_at', $date)
			->first();
	}
}
