<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TransferRequest extends Model
{
	use HasFactory;

	protected $fillable = [
		'request_id',
		'title',
		'project_id',
		'due_date',
		'priority',
		'delivery_location',
		'assignee_id',
		'description',
		'status',
		'source_project_id',
		'source_location',
		'material_request_id',
		'created_by',
		'updated_by',
	];

	public function fromProject()
	{
		return $this->belongsTo(Project::class, 'from_project_id');
	}

	public function toProject()
	{
		return $this->belongsTo(Project::class, 'to_project_id');
	}

	public function project()
	{
		return $this->belongsTo(Project::class);
	}

	public function items()
	{
		return $this->hasMany(TransferRequestItem::class);
	}

	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	public function updator()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}
	public function assignee()
	{
		return $this->belongsTo(User::class, 'assignee_id');
	}
}
