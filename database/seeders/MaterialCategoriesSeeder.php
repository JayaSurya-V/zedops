<?php

namespace Database\Seeders;

use App\Models\MaterialCategory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class MaterialCategoriesSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function generateCode($prefix)
	{
		return $prefix . '-' . rand(1000, 9999);
	}
	public function run(): void
	{
		$categories = [
			[
				'name' => 'Cement & Concrete',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Steel & Rebar',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Bricks & Blocks',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Sand & Aggregates',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Timber & Plywood',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Glass & Glazing',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Plumbing Materials',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Electrical Supplies',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Tiles & Flooring',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Paints & Finishes',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Roofing Materials',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Doors & Windows',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Fasteners & Fixings',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Safety Equipment',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Adhesives & Sealants',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Hardware & Fittings',
				'code' => $this->generateCode('MC'),
			],
			[
				'name' => 'Insulation Materials',
				'code' => $this->generateCode('MC'),
			],
		];

		foreach ($categories as $category) {
			MaterialCategory::create($category);
		}
	}
}
