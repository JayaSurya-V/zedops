<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UsedEquipments extends Model
{
	protected $fillable = [
		'daily_log_id',
		'project_id',
		'equipment_id',
		'cost_code',
		'description',
		'hours',
		'notes',
		'operator_ids',
	];

	public function Equipments()
	{
		return $this->belongsTo(Equipments::class, 'equipment_id');
	}
	public function DailyLog()
	{
		return $this->belongsTo(DailyLog::class, 'daily_log_id');
	}
	public function Project()
	{
		return $this->belongsTo(Project::class, 'project_id');
	}
}
