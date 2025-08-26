<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MaterialRequestItem extends Model
{
	use HasFactory;

	protected $fillable = [
		'material_request_id',
		'material_id',
		'specifications',
		'required_qty',
		'notes',
	];

	public function materialRequest()
	{
		return $this->belongsTo(MaterialRequest::class);
	}

	public function material()
	{
		return $this->belongsTo(MasterMaterial::class, 'material_id')->with('brand', 'uom');
	}

	public function uom()
	{
		return $this->belongsTo(Unit::class, 'uom_id');
	}
}
