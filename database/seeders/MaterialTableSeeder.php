<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MaterialTableSeeder extends Seeder {
	/**
	 * Run the database seeds.
	 */
	public function run(): void {
		DB::table('materials')->insert([
			[
				'name' => 'Cement',
				'unit_of_measure' => 'Bags',
				'description' => 'Portland cement for construction',
				'active' => true,
				'created_at' => Carbon::now(),
				'updated_at' => Carbon::now(),
			],
			[
				'name' => 'Sand',
				'unit_of_measure' => 'Cubic Meters',
				'description' => 'Fine aggregate for concrete mixing',
				'active' => true,
				'created_at' => Carbon::now(),
				'updated_at' => Carbon::now(),
			],
			[
				'name' => 'Steel Bars',
				'unit_of_measure' => 'Tons',
				'description' => 'Reinforcement steel bars',
				'active' => true,
				'created_at' => Carbon::now(),
				'updated_at' => Carbon::now(),
			],
			[
				'name' => 'Bricks',
				'unit_of_measure' => 'Pieces',
				'description' => 'Standard clay bricks',
				'active' => true,
				'created_at' => Carbon::now(),
				'updated_at' => Carbon::now(),
			],
			[
				'name' => 'Aggregate',
				'unit_of_measure' => 'Cubic Meters',
				'description' => 'Coarse aggregate for concrete',
				'active' => true,
				'created_at' => Carbon::now(),
				'updated_at' => Carbon::now(),
			],
		]);
	}
}
