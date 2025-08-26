<?php

namespace App\Models;


use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Stancl\Tenancy\Database\Concerns\CentralConnection;
use Laravel\Sanctum\HasApiTokens;

class CentralUser extends Authenticatable
{
	use Notifiable, CentralConnection, Notifiable, HasApiTokens;

	protected $table = 'users';

	protected $primaryKey = 'id';
	public $incrementing = false;
	protected $keyType = 'string';

	protected $fillable = ['id', 'tenant_id', 'name', 'email', 'password'];

	public function tenants()
	{
		return $this->belongsTo(\Stancl\Tenancy\Database\Models\Tenant::class, 'tenant_id', 'id');
	}
}
