<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RfqQuotation extends Model
{
	protected $table = 'rfq_vendor_quotes';
	protected $fillable = [
		'rfq_id',
		'rfq_vendor_id',
		'rfq_item_id',
		'availability',
		'unit_price',
		'available_qty',
		'status',
		'quoted_at',
		'total_amount',
		'created_by',
		'updated_by',
	];

	public function rfq()
	{
		return $this->belongsTo(Rfq::class)->with('purchaseRequest');
	}

	public function vendor()
	{
		return $this->belongsTo(Vendor::class, 'rfq_vendor_id', 'id');
	}

	public function rfqItem()
	{
		return $this->belongsTo(RfqItem::class, 'rfq_item_id', 'id');
	}

	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}
}
