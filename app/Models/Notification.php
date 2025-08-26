<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model {
	protected $fillable = ['title', 'description', 'user_id', 'url', 'type', 'is_read', 'created_by', 'updated_by'];
}
