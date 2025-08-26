<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Vendor extends Model
{
	use HasFactory, SoftDeletes;

	protected $fillable = [
		'name',
		'email',
		'phone',
		'address',
		'city',
		'country_state',
		'zip',
		'website',
		'industry_type',
		'dynamic_values',
		'created_by',
		'material_category'
	];

	public function employees()
	{
		return $this->hasMany(Employee::class, 'company_id', 'id')->where('employment_type', 'vendor');
	}

	public function entityMaterialCategories()
	{
		return $this->hasMany(EntityMaterialCategoryPivot::class, 'entity_id', 'id');
	}
}
