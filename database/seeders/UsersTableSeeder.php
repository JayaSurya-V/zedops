<?php

namespace Database\Seeders;

use App\Models\Employee;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UsersTableSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function run(): void
	{
		$user = new User();
		$user->name = 'Admin';
		$user->email = 'admin@deva.com';
		$user->password = Hash::make('Deva@123');
		$user->company_id = 1;
		$user->save();
		$employee = new Employee();
		$employee->user_id = $user->id;
		$employee->company_id = 1;
		$employee->email = 'admin@deva.com';
		$employee->employment_type = 'internal';
		$employee->first_name = 'Admin';
		$employee->last_name = 'User';
		$employee->save();
		$user->employee_id = $employee->id;
		$user->save();
		$user->assignRole('Admin');
	}
}
