<?php

namespace App\Models;

use App\Notifications\ResetPasswordInvitation;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Log;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;
use Laravel\Fortify\TwoFactorAuthenticatable;

class User extends Authenticatable
{
	use HasFactory, Notifiable, HasRoles, HasApiTokens, TwoFactorAuthenticatable;

	/**
	 * The attributes that are mass assignable.
	 *
	 * @var array<int, string>
	 */
	protected $fillable = ['name', 'email', 'password', 'company_id', 'employee_id', 'employment_type', 'convert_by', 'global_id'];

	/**
	 * The attributes that should be hidden for serialization.
	 *
	 * @var array<int, string>
	 */
	protected $hidden = ['password', 'remember_token'];

	/**
	 * Get the attributes that should be cast.
	 *
	 * @return array<string, string>
	 */
	protected function casts(): array
	{
		return [
			'email_verified_at' => 'datetime',
			'password' => 'hashed',
		];
	}

	public function projects()
	{
		return $this->belongsToMany(Project::class, 'project_assignments');
	}

	public function vendor()
	{
		return $this->belongsTo(Vendor::class, 'company_id');
	}

	public function contractor()
	{
		return $this->belongsTo(Contractor::class, 'company_id');
	}

	public function company()
	{
		return $this->belongsTo(Company::class);
	}
	public function sendPasswordResetNotification($token)
	{
		try {
			$this->notify(new ResetPasswordInvitation($token));
		} catch (\Exception $e) {
			Log::error($e->getMessage());
		}
	}
}
