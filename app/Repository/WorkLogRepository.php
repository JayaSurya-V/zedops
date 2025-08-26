<?php

namespace App\Repository;

use App\Models\WorkLog;

class WorkLogRepository
{
	public function getWorkLogs($projectId, $dailyLogId)
	{
		return WorkLog::where('project_id', $projectId)
			->where('daily_log_id', $dailyLogId)
			->with('unit:id,name,abbreviation')
			->get();
	}

	public function storeWorkLog($validatedData)
	{
		return WorkLog::create($validatedData);
	}

	public function deleteWorkLog($id)
	{
		return WorkLog::destroy($id);
	}

	public function getWorkLogById($id)
	{
		return WorkLog::find($id);
	}

	public function getRecentWorkLogs($projectId)
	{
		return WorkLog::where('project_id', $projectId)
			->whereDate('created_at', date('Y-m-d'))
			->orderBy('created_at', 'desc')
			->take(3)
			->get();
	}
}
