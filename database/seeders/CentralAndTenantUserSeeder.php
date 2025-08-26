<?php

namespace Database\Seeders;

use App\Models\Employee;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use App\Models\CentralUser;
use App\Models\Tenant;
use App\Models\User;

class CentralAndTenantUserSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function run(): void
	{
		$tenant = Tenant::create(['id' => 'gb']);
		$tenant->domains()->create(['domain' => 'gb.localhost']);

		// 1. Create Central User
		CentralUser::create([
			'tenant_id' => $tenant->id,
			'name' => 'Admin',
			'email' => 'admin@gb.com',
			'password' => Hash::make('Admin@123'),
		]);

		// 3. Create User in Tenant DB
		tenancy()->initialize($tenant);

		$this->call([
			TenantDataSeeder::class,
		]);

		$user = new User();
		$user->name = 'Admin';
		$user->tenant_id = $tenant->id;
		$user->email = 'admin@gb.com';
		$user->password = Hash::make('Admin@123');
		$user->company_id = 1;
		$user->save();
		$employee = new Employee();
		$employee->user_id = $user->id;
		$employee->company_id = 1;
		$employee->email = 'admin@gb.com';
		$employee->employment_type = 'internal';
		$employee->first_name = 'Admin';
		$employee->last_name = 'User';
		$employee->save();
		$user->employee_id = $employee->id;
		$user->save();
		$user->assignRole('Admin');

		tenancy()->end();
		$this->command->info('✅ Central and tenant users seeded successfully!');
	}
}
