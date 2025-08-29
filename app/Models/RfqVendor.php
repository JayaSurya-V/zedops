<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RfqVendor extends Model
{
	protected $fillable = [
		'rfq_id',
		'rfq_vendor_id',
		'email_sent',
		'status',
		'email_sent_at',
		'email_subject',
		'total_amount',
		'email_body',
		'email_cc',
		'delivery_terms',
		'payment_terms',
		'inclusive_notes',
		'exclusive_notes',
		'currency',
		'valid_until_date',
		'attachments',
		'created_by',
		'updated_by',
		'approved_status',
	];

	public function vendor()
	{
		return $this->belongsTo(Vendor::class, 'rfq_vendor_id', 'id');
	}

	public function rfq()
	{
		return $this->belongsTo(RFQ::class, 'rfq_id', 'id');
	}


	public function quotations()
	{
		return $this->hasMany(RfqQuotation::class, 'rfq_vendor_id', 'id');
	}
}
