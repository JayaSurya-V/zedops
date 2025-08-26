<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaterialBrand extends Model
{
	protected $fillable = [
		'id',
		'name',
		'description',
	];
}
