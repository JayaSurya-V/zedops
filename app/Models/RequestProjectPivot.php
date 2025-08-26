<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RequestProjectPivot extends Model
{
	protected $fillable = ['project_id', 'request_template_id', 'created_by', 'updated_by'];

	public function requestTemplates()
	{
		return $this->belongsTo(RequestTemplate::class, 'request_template_id');
	}

	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by', 'id');
	}
	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by', 'id');
	}
}
