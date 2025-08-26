<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DailyLog extends Model {
	use HasFactory;

	protected $fillable = [
		'project_id',
		'supervisor_id',
		'arrival_date',
		'arrival_time',
		'departure_time',
		'task_performed',
		'status',
		'approved_by',
		'approved_at',
		'submitted_at',
		'created_by',
		'updated_by',
	];

	public function supervisor() {
		return $this->belongsTo(User::class, 'supervisor_id');
	}

	public function project() {
		return $this->belongsTo(Project::class, 'project_id');
	}

	public function creator() {
		return $this->belongsTo(User::class, 'created_by');
	}

	public function dailyLogCondition() {
		return $this->hasOne(DailyLogCondition::class, 'daily_log_id');
	}
	public function workLogs() {
		return $this->hasMany(WorkLog::class, 'daily_log_id', 'id');
	}
	public function deliveredMaterials() {
		return $this->hasMany(DeliveredMaterial::class, 'daily_log_id');
	}
	public function usedMaterials() {
		return $this->hasMany(UsedMaterial::class, 'daily_log_id');
	}
	public function materialNotes() {
		return $this->hasMany(MaterialNote::class, 'daily_log_id');
	}
	public function deliveredEquipments() {
		return $this->hasMany(DeliveredEquipments::class, 'daily_log_id');
	}
	public function usedEquipments() {
		return $this->hasMany(UsedEquipments::class, 'daily_log_id');
	}
	public function equipmentNotes() {
		return $this->hasMany(EquipmentNote::class, 'daily_log_id');
	}

	public function issuesAndConcerns() {
		return $this->hasMany(IssuesAndConcern::class, 'daily_log_id');
	}

	public function surveys() {
		return $this->hasOne(Survey::class, 'daily_log_id');
	}

	public function user() {
		return $this->belongsTo(User::class, 'created_by');
	}
}
