<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PurchaseRequestItem extends Model
{
	use HasFactory;

	protected $fillable = [
		'purchase_request_id',
		'material_id',
		'specifications',
		'required_qty',
		'notes',
	];

	public function purchaseRequest()
	{
		return $this->belongsTo(PurchaseRequest::class);
	}

	public function material()
	{
		return $this->belongsTo(MasterMaterial::class, 'material_id');
	}

	public function uom()
	{
		return $this->belongsTo(Unit::class, 'uom_id');
	}

	public function rfqItems()
	{
		return $this->hasMany(RfqItem::class);
	}
}
