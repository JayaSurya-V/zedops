<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EntityMaterialCategoryPivot extends Model
{
	protected $fillable = [
		'material_category_id',
		'entity_id',
	];

	public function materialCategory()
	{
		return $this->belongsTo(MaterialCategory::class);
	}
	public function entity()
	{
		return $this->hasMany(vendor::class, 'id', 'entity_id');
	}
}
