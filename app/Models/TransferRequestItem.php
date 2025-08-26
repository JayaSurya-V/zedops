<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TransferRequestItem extends Model
{
	use HasFactory;

	protected $fillable = [
		'transfer_request_id',
		'material_id',
		'specifications',
		'required_qty',
		'unit',
	];

	public function transferRequest()
	{
		return $this->belongsTo(TransferRequest::class);
	}

	public function material()
	{
		return $this->belongsTo(MasterMaterial::class, 'material_id')->with('brand', 'uom');
	}
}
