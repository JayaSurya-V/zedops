<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MasterMaterial extends Model
{
	protected $fillable = [
		'id',
		'item_code',
		'main_category_id',
		'sub_category_id',
		'item_type',
		'name',
		'brand_id',
		'model',
		'uom_id',
		'description',
		'inventory_account_id',
		'opening_stock_qty',
		'unit_price',
		'currency_id',
		'dimension_length',
		'dimension_width',
		'dimension_height',
		'dimension_unit',
		'weight',
		'weight_unit',
		'color',
		'size',
		'size_unit',
		'packaging_details',
		'specification_desc',
		'country',
		'storage_details',
		'created_by',
		'updated_by',
	];

	public function brand()
	{
		return $this->belongsTo(MaterialBrand::class, 'brand_id');
	}

	public function uom()
	{
		return $this->belongsTo(Unit::class, 'uom_id');
	}
	public function currency()
	{
		return $this->belongsTo(Currency::class, 'currency_id');
	}
	public function mainCategory()
	{
		return $this->belongsTo(MaterialMasterCategory::class, 'main_category_id');
	}
	public function subCategory()
	{
		return $this->belongsTo(MaterialMasterCategory::class, 'sub_category_id');
	}
}
