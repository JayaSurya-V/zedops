<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveredMaterialItem extends Model {
	protected $fillable = ['delivered_material_id', 'material_id', 'unit_id', 'quantity'];
	public function material() {
		return $this->belongsTo(Material::class, 'material_id');
	}
	public function unit() {
		return $this->belongsTo(Unit::class, 'unit_id');
	}
}
