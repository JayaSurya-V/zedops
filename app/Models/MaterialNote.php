<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaterialNote extends Model {
	protected $fillable = ['daily_log_id', 'project_id', 'notes'];
}
