<?php

namespace App\Repository;

use App\Models\ActivityLog;

class ActivityRepository
{

	public function getRecentActivities($start, $end)
	{
		return ActivityLog::select('user_id', 'description', 'action')
			->with(['user' => function ($query) {
				$query->select('id', 'name');
			}])
			->orderBy('created_at', 'desc')
			->limit($end - $start)
			->offset($start)
			->get(['user_id', 'user.name', 'description', 'action']);
	}
}
