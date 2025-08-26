<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model {
	use HasFactory, SoftDeletes;

	protected $fillable = [
		'id',
		'first_name',
		'last_name',
		'email',
		'phone',
		'employment_type',
		'job_title',
		'classification',
		'emergency_contact_name',
		'emergency_contact_relationship',
		'emergency_contact_phone',
		'is_current_company',
		'branch_id',
		'company_id',
		'created_by',
		'emp_id',
		'dynamic_values',

	];

	public function branch() {
		return $this->belongsTo(Branch::class, 'branch_id');
	}

	public function vendor() {
		return $this->belongsTo(Vendor::class, 'company_id');
	}

	public function contractor() {
		return $this->belongsTo(Contractor::class, 'company_id');
	}

	public function company() {
		return $this->belongsTo(Company::class, 'company_id');
	}

	public function user() {
		return $this->belongsTo(User::class, 'user_id');
	}
}
