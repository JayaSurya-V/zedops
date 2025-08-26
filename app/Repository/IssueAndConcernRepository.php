<?php

namespace App\Repository;

use App\Models\IssuesAndConcern;

class IssueAndConcernRepository
{
	public function findAllIssueAndConcern($projectId = null)
	{
		$query = IssuesAndConcern::query();
		if ($projectId) {
			$query->where('project_id', $projectId);
		}
		return $query->count();
	}
}
