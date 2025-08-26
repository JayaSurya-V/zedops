<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PurchaseRequest extends Model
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
		'material_request_id',
	];

	public function items()
	{
		return $this->hasMany(PurchaseRequestItem::class)
			->with('material');
	}

	public function project()
	{
		return $this->belongsTo(Project::class);
	}

	public function createdBy()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	public function updatedBy()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}

	public function materialRequest()
	{
		return $this->belongsTo(MaterialRequest::class);
	}

	public function rfqs()
	{
		return $this->hasMany(Rfq::class);
	}

	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}
	public function assignee()
	{
		return $this->belongsTo(User::class, 'assignee_id');
	}
}
