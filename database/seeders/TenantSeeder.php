<?php

namespace Database\Seeders;

use App\Models\Tenant;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TenantSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function run(): void
	{
		$tenant1 = Tenant::create(['id' => 'gb']);
		$tenant1->domains()->create(['domain' => 'gb.localhost']);
		// $tenant2 = Tenant::create(['id' => 'giga-base']);
		// $tenant2->domains()->create(['domain' => 'giga-base.localhost']);
	}
}
