<?php

namespace Database\Seeders;

use App\Models\RequestType;
use Illuminate\Database\Seeder;

class RequestTypeSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function run(): void
	{
		$types = [
			[
				'name' => 'Material Request',
				'slug' => 'material-request',
			],
			[
				'name' => 'Equipment Request',
				'slug' => 'equipment-request',
			],
			[
				'name' => 'Leave Request',
				'slug' => 'leave-request',
			],
		];

		foreach ($types as $type) {
			RequestType::create($type);
		}
	}
}
