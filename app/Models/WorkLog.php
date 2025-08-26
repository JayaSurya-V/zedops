<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WorkLog extends Model
{
	protected $fillable = [
		'project_id',
		'daily_log_id',
		'activity_name',
		'quantity',
		'unit_id',
		'team',
		'work_type',
		'attachments',
		'created_by',
		'updated_by',
	];

	public function unit()
	{
		return $this->belongsTo(Unit::class, 'unit_id');
	}
	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}
	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}
	public function project()
	{
		return $this->belongsTo(Project::class, 'project_id');
	}
}
