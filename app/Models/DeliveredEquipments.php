<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class DeliveredEquipments extends Model
{
	use HasFactory;

	protected $fillable = [
		'daily_log_id',
		'project_id',
		'equipment_id',
		'delivered_by',
		'time',
		'returned',
		'show_until_returned',
		'notes',
		'ownership_status',
	];

	public function Equipments()
	{
		return $this->belongsTo(Equipments::class, 'equipment_id');
	}

	public function Project()
	{
		return $this->belongsTo(Project::class, 'project_id');
	}

	public function DailyLog()
	{
		return $this->belongsTo(DailyLog::class, 'daily_log_id');
	}
}
