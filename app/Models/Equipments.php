<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Equipments extends Model {
	protected $fillable = ['name', 'description', 'active', 'project_id', 'daily_log_id'];
}
