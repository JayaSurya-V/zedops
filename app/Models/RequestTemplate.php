<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RequestTemplate extends Model
{
	protected $fillable = ['name', 'number_prefix', 'request_id', 'dynamic_section_fields', 'created_by', 'updated_by', 'request_type_id'];

	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}

	public function RequestTemplateProjects()
	{
		return $this->hasMany(RequestProjectPivot::class, 'request_template_id', 'id');
	}
	public function requestType()
	{
		return $this->belongsTo(RequestType::class, 'request_type_id');
	}
}
