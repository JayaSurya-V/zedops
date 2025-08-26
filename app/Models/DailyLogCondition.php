<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DailyLogCondition extends Model {
	protected $fillable = [
		'daily_log_id',
		'temperature',
		'conditions',
		'weather_notes',
		'weather_delay',
		'schedule_delay',
		'weather_delay_notes',
		'schedule_delay_notes',
		'site_condition',
		'site_condition_notes',
		'site_name',
		'users_id',
		'employee_work_notes',
		'visitor_status',
		'visitor_notes',
		'other_notes',
	];
}
