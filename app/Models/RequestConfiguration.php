<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RequestConfiguration extends Model
{
	use HasFactory;

	protected $fillable = [
		'request_type',
		'prefix',
		'next_serial_number',
		'suffix',
	];
}
