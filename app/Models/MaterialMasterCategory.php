<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaterialMasterCategory extends Model
{
	protected $table = 'material_master_categories';

	protected $fillable = [
		'id',
		'parent_id',
		'name',
		'description',
		'code_prefix',
		'starting_serial_no',
		'is_main_category',
		'created_by',
		'updated_by',
	];

	public function children()
	{
		return $this->hasMany(MaterialMasterCategory::class, 'parent_id');
	}

	public function creator()
	{
		return $this->belongsTo(User::class, 'created_by');
	}

	public function updater()
	{
		return $this->belongsTo(User::class, 'updated_by');
	}
}
