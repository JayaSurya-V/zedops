<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use App\Models\Customer;
use Illuminate\Database\Seeder;

class CustomerSeeder extends Seeder {
	/**
	 * Run the database seeds.
	 */
	public function run(): void {
		$customers = [
			[
				'name' => 'ABC Real Estate Ltd.',
				'email' => 'mark.anderson@abcrealestate.com',
				'phone' => '+1-555-1010',
				'address_line1' => '500 Main Street',
				'address_line2' => 'Apt 1',
				'city' => 'Los Angeles',
				'state' => 'CA',
				'postal_code' => '90001',
				'created_by' => 1,
			],
			[
				'name' => 'Future Homes Inc.',
				'email' => 'lisa.carter@futurehomes.com',
				'phone' => '+1-555-1020',
				'address_line1' => '350 Lakeview Ave',
				'address_line2' => 'Apt 2',
				'city' => 'Chicago',
				'state' => 'IL',
				'postal_code' => '60601',
				'created_by' => 1,
			],
			[
				'name' => 'Elite Property Group',
				'email' => 'richard.thompson@elitepg.com',
				'phone' => '+1-555-1030',
				'address_line1' => '700 Ocean Drive',
				'address_line2' => 'Apt 3',
				'city' => 'Miami',
				'state' => 'FL',
				'postal_code' => '33101',
				'created_by' => 1,
			],
			[
				'name' => 'Prestige Builders',
				'email' => 'emily.reynolds@prestigebuilders.com',
				'phone' => '+1-555-1040',
				'address_line1' => '880 Greenway Rd',
				'address_line2' => 'Apt 4',
				'city' => 'Austin',
				'state' => 'TX',
				'postal_code' => '73301',
				'created_by' => 1,
			],
			[
				'name' => 'Urban Living LLC',
				'email' => 'daniel.scott@urbanliving.com',
				'phone' => '+1-555-1050',
				'address_line1' => '120 Pine Street',
				'address_line2' => 'Apt 5',
				'city' => 'Seattle',
				'state' => 'WA',
				'postal_code' => '98101',
				'created_by' => 1,
			],
			[
				'name' => '4400017516 - RAILWAY EXTENSION',
				'email' => '4400017516@railwayextension.com',
				'phone' => '+1-555-1060',
				'address_line1' => '120 Pine Street',
				'address_line2' => 'Apt 5',
				'city' => 'Seattle',
				'state' => 'WA',
				'postal_code' => '98101',
				'created_by' => 1,
			],
		];
		foreach ($customers as $customer) {
			Customer::create($customer);
		}
	}
}
