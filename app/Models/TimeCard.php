<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Scopes\TimeCardScope;

class TimeCard extends Model
{
	protected $fillable = [
		'project_id',
		'check_in',
		'check_out',
		'total_working_hours',
		'status',
		'cost_code',
		'task_notes',
		'is_injury',
		'last_paused_at',
		'paused_duration',
		'created_by',
		'updated_by',
	];

	protected $casts = [
		'check_in' => 'datetime',
		'check_out' => 'datetime',
		'last_paused_at' => 'datetime',
	];

	public function getTotalHoursAttribute()
	{
		$checkOut = $this->check_out ?? now();
		$totalTime = $this->check_in->diffInSeconds($checkOut);
		$actualWorkedSeconds = $totalTime - $this->paused_duration;

		return round($actualWorkedSeconds / 3600, 2); // Convert to hours
	}

	public function project()
	{
		return $this->belongsTo(Project::class, 'project_id');
	}

	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	protected static function booted()
	{
		static::addGlobalScope(new TimeCardScope());
	}

	public function getCheckInAttribute($value)
	{
		return \Carbon\Carbon::parse($value)->format('d F Y, h:i A');
	}

	public function getCheckOutAttribute($value)
	{
		return \Carbon\Carbon::parse($value)->format('d F Y, h:i A');
	}
}
