<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RfqItem extends Model
{
	protected $fillable = [
		'rfq_id',
		'material_id',
		'required_qty',
		'specifications',
	];

	public function rfq()
	{
		return $this->belongsTo(Rfq::class);
	}

	public function material()
	{
		return $this->belongsTo(MasterMaterial::class, 'material_id');
	}

	public function uom()
	{
		return $this->belongsTo(Unit::class, 'uom_id');
	}
}
