<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Scopes\InspectionScope;

class Inspection extends Model
{
	protected $fillable = [
		'project_id',
		'dynamic_form_id',
		'dynamic_data',
		'attachments',
		'created_by',
		'updated_by',
		'inspection_type',
	];

	public function project()
	{
		return $this->belongsTo(Project::class, 'project_id');
	}

	protected static function booted()
	{
		static::addGlobalScope(new InspectionScope());
	}

	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by')->with('roles:id,name');
	}

	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}
}
