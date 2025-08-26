<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TenantDataSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function run(): void
	{
		$this->call([
			PermissionGroupTableSeeder::class,
			PermissionTableSeeder::class,
			RoleTableSeeder::class,
			CompanyTableSeeder::class,
			// BranchTableSeeder::class,
			// EmployeesTableSeeder::class,
			// UsersTableSeeder::class,
			FileTableSeeder::class,
			CustomerSeeder::class,
			RoleSeeder::class,
			UnitsSeeder::class,
			MaterialTableSeeder::class,
			CurrencySeeder::class,
			RequestTypeSeeder::class,
			ProjectSeeder::class,
		]);
	}
}
