<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Material extends Model
{
	protected $fillable = [
		'name',
		'unit_of_measure',
		'description',
		'category_id',
		'code',
	];

	public function materialCategories()
	{
		return $this->belongsToMany(MaterialCategory::class, 'material_category_material');
	}

	public function materials()
	{
		return $this->belongsToMany(Material::class, 'material_category_material');
	}
	public function materialCategoriesMaterial()
	{
		return $this->belongsTo(MaterialCategoryMaterial::class, 'id', 'material_id');
	}
}
