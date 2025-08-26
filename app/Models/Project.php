<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Scopes\ProjectScope;

class Project extends Model
{
	use HasFactory;
	protected $fillable = [
		'project_id',
		'project_name',
		'project_status',
		'project_type',
		'customer',
		'street_address1',
		'street_address2',
		'city',
		'state',
		'postal',
		'dynamic_values',
	];
	public function projectLocation()
	{
		return $this->hasOne(ProjectLocation::class, 'project_id'); // Adjust the foreign key as necessary
	}

	public function projectLocations()
	{
		return $this->hasMany(ProjectLocation::class, 'project_id');
	}

	public function customer()
	{
		return $this->belongsTo(Customer::class, 'customer_id'); // Adjust the foreign key as necessary
	}

	public function users()
	{
		return $this->belongsToMany(User::class, 'project_assignments');
	}

	protected static function booted()
	{
		static::addGlobalScope(new ProjectScope());
	}
	public function dailyLogs()
	{
		return $this->hasMany(DailyLog::class, 'project_id');
	}

	public function documentProjectFolder()
	{
		return $this->hasOne(DocumentProjectFolder::class, 'project_id');
	}

	public function currency()
	{
		return $this->belongsTo(Currency::class, 'currency_id');
	}

	public function projectSurvey()
	{
		return $this->hasOne(ProjectSurvey::class, 'project_id', 'id');
	}
	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}
}
