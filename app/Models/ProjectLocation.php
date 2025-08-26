<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProjectLocation extends Model {
	use HasFactory;
	protected $fillable = [
		'project_id',
		'street_address1',
		'street_address2',
		'city',
		'state',
		'postal_code',
		'country_state',
	];
}
