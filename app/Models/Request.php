<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Scopes\RequestScope;

class Request extends Model
{
	protected $fillable = [
		'name',
		'request_id',
		'request_type_id',
		'number_prefix',
		'project_id',
		'dynamic_fields',
		'status',
		'attachments',
		'comments',
		'created_by',
		'updated_by',
	];

	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}

	public function rfq()
	{
		return $this->belongsTo(Rfq::class, 'id', 'material_request_id');
	}

	public function project()
	{
		return $this->belongsTo(Project::class, 'project_id');
	}
	protected static function booted()
	{
		static::addGlobalScope(new RequestScope());
	}
}
