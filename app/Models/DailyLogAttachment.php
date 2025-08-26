<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DailyLogAttachment extends Model {
	protected $fillable = [
		'project_id',
		'daily_log_id',
		'file_name',
		'file_path',
		'folder_type',
		'mime',
		'size',
		'file_exist',
		'created_by',
		'updated_by',
	];

	public function user() {
		return $this->belongsTo(User::class, 'created_by');
	}
	public function creator() {
		return $this->belongsTo(User::class, 'created_by');
	}
}
