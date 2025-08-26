<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TimeCardLog extends Model {
	protected $fillable = ['time_card_id', 'action', 'timestamp'];
}
