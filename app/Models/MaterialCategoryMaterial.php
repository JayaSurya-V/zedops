<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaterialCategoryMaterial extends Model
{
	protected $table = 'material_category_material';

	protected $fillable = [
		'material_id',
		'material_category_id',
	];

	public function entityMaterialCategory()
	{
		return $this->hasMany(EntityMaterialCategoryPivot::class, 'material_category_id', 'material_category_id');
	}
}
