<?php

namespace App\Services;

use App\Helpers\ActivityLogger;
use App\Repository\TimeCardRepository;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;

class TimeCardService
{
	protected $timeCardRepository;

	public function __construct(TimeCardRepository $timeCardRepository)
	{
		$this->timeCardRepository = $timeCardRepository;
	}

	public function createTimeCard($request)
	{
		$validated = $request->validate([
			'project_id' => 'required|exists:projects,id',
			'cost_code' => 'required',
		], [
			'project_id.required' => 'please select the project',
			'cost_code.required' => 'please select the cost code',
		]);
		$user = Auth::user();
		$existingTimeCard = $this->timeCardRepository->findUserTimeCardForToday($user->id, $request['project_id']);
		if ($existingTimeCard) {
			throw new \Exception('You already have an timecard for today');
		}

		$validated['check_in'] = now();
		$validated['status'] = 'checked_in';
		$validated['paused_duration'] = 0;
		$validated['created_by'] = $user->id;
		$validated['updated_by'] = $user->id;

		$timeCard = $this->timeCardRepository->createTimeCard($validated);
		ActivityLogger::log(
			module: 'time_cards',
			action: 'created',
			recordId: $timeCard->id,
			description: "Time Card created {$timeCard->name} for {$timeCard->project->project_name} project on created time card at " . Carbon::parse($timeCard->created_at)->format('M j, Y'),
			changes: [
				'before' => null,
				'after'  => $timeCard,
			]
		);
		return $timeCard;
	}

	public function updateTimeCard($request, $timeCardId)
	{
		$validated = $request->validate([
			'status' => 'required|in:paused,resumed,checked_out',
			'task_notes' => 'nullable|string',
			'is_injury' => 'nullable|boolean',
		]);

		if ($validated['status'] == 'paused') {
			$validated['last_paused_at'] = now();
		}

		if ($validated['status'] == 'resumed' && $timeCardId->last_paused_at) {
			$pausedDuration = $timeCardId->paused_duration + $timeCardId->last_paused_at->diffInSeconds(now());
			$validated['paused_duration'] = $pausedDuration;
			$validated['last_paused_at'] = null; // Reset last paused time
		}

		if ($validated['status'] == 'checked_out') {
			$validated['check_out'] = now();
			$totalDuration = $timeCardId->check_in
				? now()->diffInSeconds($timeCardId->check_in) - $timeCardId->paused_duration
				: 0;

			$validated['total_working_hours'] = round($totalDuration / 3600, 2);
		}
		$user = Auth::user();
		$validated['updated_by'] = $user->id;
		$this->timeCardRepository->updateTimeCard($validated, $timeCardId);
		$timeCard = $this->timeCardRepository->findTimeCardById($timeCardId->id);
		ActivityLogger::log(
			module: 'time_cards',
			action: 'updated',
			recordId: $timeCardId->id,
			description: "Time Card status changed as {$validated['status']} for {$timeCard->project->project_name} project on created at " . Carbon::parse($timeCard->created_at)->format('M j, Y'),
			changes: [
				'before' => $timeCardId,
				'after'  => $validated,
			]
		);
		return $timeCardId;
	}

	public function findAllTimeCards($request)
	{
		$search = $request->input('search');
		$fromDate = $request->input('from_date');
		$toDate = $request->input('to_date');

		return $this->timeCardRepository->findAllTimeCards($search, $fromDate, $toDate);
	}

	public function findTodayTimeCard($userId)
	{
		$currenDate = now();
		$timeCard = $this->timeCardRepository->findTimeCardByIdAndDate($userId, $currenDate);
		if ($timeCard->status == 'checked_out') {
			return null;
		}
		return $timeCard;
	}
}
