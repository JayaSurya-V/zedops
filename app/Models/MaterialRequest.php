<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MaterialRequest extends Model
{
	use HasFactory;

	protected $fillable = [
		'request_id',
		'title',
		'project_id',
		'source_project_id',
		'source_location',
		'assignee_id',
		'due_date',
		'priority',
		'delivery_location',
		'description',
		'status',
		'created_by',
		'updated_by',
		'line_items'
	];

	public function items()
	{
		return $this->hasMany(MaterialRequestItem::class)->with('material');
	}

	public function project()
	{
		return $this->belongsTo(Project::class);
	}

	// public function sourceProject()
	// {
	//     return $this->belongsTo(Project::class, 'source_project_id');
	// }

	public function assignee()
	{
		return $this->belongsTo(User::class, 'assignee_id');
	}

	public function createdBy()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	public function updatedBy()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}
}
