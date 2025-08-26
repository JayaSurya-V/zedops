<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class IssuesAndConcern extends Model
{
	protected $fillable = [
		'daily_log_id',
		'project_id',
		'category',
		'type',
		'description',
		'time',
		'team',
		'attachments',
	];

	public function dailyLog()
	{
		return $this->belongsTo(DailyLog::class);
	}

	public function project()
	{
		return $this->belongsTo(Project::class);
	}
}
