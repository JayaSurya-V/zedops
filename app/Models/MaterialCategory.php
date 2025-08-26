<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaterialCategory extends Model
{
	protected $fillable = [
		'name',
		'code',
	];

	public function entities()
	{
		return $this->belongsToMany(EntityMaterialCategoryPivot::class);
	}
}
