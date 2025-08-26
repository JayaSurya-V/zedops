<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UsedMaterial extends Model
{
	protected $fillable = ['daily_log_id', 'project_id', 'material_id', 'quantity_used', 'notes', 'unit_id'];

	public function material()
	{
		return $this->belongsTo(Material::class, 'material_id');
	}
	public function unit()
	{
		return $this->belongsTo(Unit::class, 'unit_id');
	}

	public function dailyLog()
	{
		return $this->belongsTo(DailyLog::class, 'daily_log_id');
	}

	public function project()
	{
		return $this->belongsTo(Project::class, 'project_id');
	}
}
