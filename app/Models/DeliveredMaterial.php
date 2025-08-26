<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveredMaterial extends Model
{
	protected $fillable = [
		'project_id',
		'delivered_by',
		'daily_log_id',
		'time',
		'quantity_delivered',
		'quantity_back_order',
		'quantity_used',
		'notes',
		'unit_id',
	];

	public function material()
	{
		return $this->belongsTo(Material::class, 'material_id');
	}
	public function unit()
	{
		return $this->belongsTo(Unit::class, 'unit_id');
	}

	public function deliveredMaterialItem()
	{
		return $this->hasMany(DeliveredMaterialItem::class, 'delivered_material_id', 'id');
	}

	public function dailyLog()
	{
		return $this->belongsTo(DailyLog::class, 'daily_log_id', 'id');
	}

	public function project()
	{
		return $this->belongsTo(Project::class, 'project_id', 'id');
	}
}
