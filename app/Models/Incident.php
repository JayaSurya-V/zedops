<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Scopes\IncidentScope;

class Incident extends Model
{
	protected $fillable = [
		'project_id',
		'incident_name',
		'status',
		'recordable',
		'attachments',
		'incident_date',
		'incident_time',
		'incident_location',
		'illness_injury_type',
		'injured_employee',
		'employee_ids',
		'date_of_hire',
		'injury_description',
		'activity_prior',
		'incident_recount',
		'body_effect',
		'harm_source',
		'treated_in_er',
		'hospitalized',
		'incident_outcome',
		'days_away_from_work',
		'job_transfer_days',
		'date_of_death',
		'created_by',
		'updated_by',
		'signature',
	];

	public function project()
	{
		return $this->belongsTo(Project::class, 'project_id');
	}
	protected static function booted()
	{
		static::addGlobalScope(new IncidentScope());
	}
	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}
}
