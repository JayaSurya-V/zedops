<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EmployeesTableSeeder extends Seeder {
	/**
	 * Run the database seeds.
	 */
	public function run(): void {
		DB::table('employees')->insert([
			[
				'id' => 1,
				'company_id' => 1,
				'branch_id' => 1,
				'first_name' => 'John',
				'last_name' => 'Doe',
				'email' => 'john.doe@company.com',
				'phone' => '123-456-7890',
				'position' => 'Manager',
				'is_user' => 1,
				'created_at' => Carbon::now(),
				'updated_at' => Carbon::now(),
			],
			[
				'id' => 2,
				'company_id' => 1,
				'branch_id' => 1,
				'first_name' => 'Jane',
				'last_name' => 'Doe',
				'email' => 'jane.doe@company.com',
				'phone' => '987-654-3210',
				'position' => 'Developer',
				'is_user' => 1,
				'created_at' => Carbon::now(),
				'updated_at' => Carbon::now(),
			],
		]);
	}
}
