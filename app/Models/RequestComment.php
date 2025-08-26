<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RequestComment extends Model {
	protected $fillable = ['request_id', 'comments', 'attachments', 'created_by', 'updated_by'];

	public function creator() {
		return $this->belongsTo(User::class, 'created_by')->with('roles:id,name');
	}

	public function updater() {
		return $this->belongsTo(User::class, 'updated_by')->with('roles:id,name');
	}

	public function request() {
		return $this->belongsTo(Request::class, 'request_id', 'id');
	}
}
