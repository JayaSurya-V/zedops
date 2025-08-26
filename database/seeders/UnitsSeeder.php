<?php

namespace Database\Seeders;

use App\Models\Unit;
use Illuminate\Database\Seeder;

class UnitsSeeder extends Seeder {
	/**
	 * Run the database seeds.
	 */
	public function run(): void {
		Unit::insert([
			['name' => 'Piece', 'abbreviation' => 'pcs', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Box', 'abbreviation' => 'box', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Bag', 'abbreviation' => 'bag', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Ton', 'abbreviation' => 'ton', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Kilogram', 'abbreviation' => 'kg', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Meter', 'abbreviation' => 'm', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Square Meter', 'abbreviation' => 'm²', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Cubic Meter', 'abbreviation' => 'm³', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Roll', 'abbreviation' => 'roll', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Bundle', 'abbreviation' => 'bundle', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Sheet', 'abbreviation' => 'sheet', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Liter', 'abbreviation' => 'liter', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Gallon', 'abbreviation' => 'gallon', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Drum', 'abbreviation' => 'drum', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Pallet', 'abbreviation' => 'pallet', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Pack', 'abbreviation' => 'pack', 'created_at' => now(), 'updated_at' => now()],
			['name' => 'Set', 'abbreviation' => 'set', 'created_at' => now(), 'updated_at' => now()],
		]);
	}
}
