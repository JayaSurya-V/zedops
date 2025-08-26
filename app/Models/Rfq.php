<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rfq extends Model

{
	protected $fillable = [
		'id',
		'rfq_number',
		'material_request_id',
		'title',
		'project_id',
		'purchase_request_id',
		'due_date',
		'notes',
		'status',
		'created_by',
		'updated_by',
	];

	public function project()
	{
		return $this->belongsTo(Project::class, 'project_id', 'id');
	}
	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by', 'id');
	}
	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by', 'id');
	}
	public function rfqItems()
	{
		return $this->hasMany(RfqItem::class, 'rfq_id', 'id');
	}
	public function rfqVendor()
	{
		return $this->hasMany(RfqVendor::class, 'rfq_id', 'id')->with('vendor');
	}
	public function purchaseRequest()
	{
		return $this->belongsTo(PurchaseRequest::class, 'purchase_request_id', 'id');
	}
}
