<?php

namespace Database\Seeders;

use App\Models\MasterMaterial;
use App\Models\MaterialBrand;
use App\Models\MaterialMasterCategory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use App\Models\Project;
use App\Models\ProjectLocation;
use Illuminate\Database\Seeder;

class ProjectSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function run(): void
	{
		$projects = [
			[
				'project_id' => 'GBC-1001',
				'project_name' => 'Dubai Mall Expansion',
				'status' => 'on_going',
				'customer_id' => 4,
				'type' => 'Commercial',
				'start_date' => '2024-01-15',
				'end_date' => '2026-06-30',
				'project_value' => '1200000000',
				'currency_id' => 2,
				'created_by' => 1,
				'updated_by' => 1,
			],
			[
				'project_id' => 'GBC-1002',
				'project_name' => 'Riyadh Metro Station',
				'status' => 'on_going',
				'customer_id' => 4,
				'type' => 'Infrastructure',
				'start_date' => '2023-03-01',
				'end_date' => '2027-12-15',
				'project_value' => '950000000',
				'currency_id' => 8,
				'created_by' => 1,
				'updated_by' => 1,
			],
			[
				'project_id' => 'GBC-1003',
				'project_name' => 'Lusail Stadium Renovation',
				'status' => 'on_going',
				'customer_id' => 4,
				'type' => 'Infrastructure',
				'start_date' => '2022-05-10',
				'end_date' => '2025-08-20',
				'project_value' => '780000000',
				'currency_id' => 10,
				'created_by' => 1,
				'updated_by' => 1,
			],
			[
				'project_id' => 'GBC-1004',
				'project_name' => 'Muscat International Hotel',
				'status' => 'bidding',
				'customer_id' => 4,
				'type' => 'Commercial',
				'start_date' => '2024-02-01',
				'end_date' => '2026-11-30',
				'project_value' => '350000000',
				'currency_id' => 19,
				'created_by' => 1,
				'updated_by' => 1,
			],
			[
				'project_id' => 'GBC-1005',
				'project_name' => 'Jeddah Waterfront Apartments',
				'status' => 'on_hold',
				'customer_id' => 4,
				'type' => 'Residential',
				'start_date' => '2023-07-01',
				'end_date' => '2026-05-01',
				'project_value' => '500000000',
				'currency_id' => 4,
				'created_by' => 1,
				'updated_by' => 1,
			],
			[
				'project_id' => 'GBC-1006',
				'project_name' => 'Abu Dhabi Solar Plant',
				'status' => 'completed',
				'customer_id' => 4,
				'type' => 'Infrastructure',
				'start_date' => '2022-09-20',
				'end_date' => '2025-03-15',
				'project_value' => '620000000',
				'currency_id' => 9,
				'created_by' => 1,
				'updated_by' => 1,
			],
			[
				'project_id' => 'GBC-1007',
				'project_name' => 'Kuwait Financial Tower',
				'status' => 'others',
				'customer_id' => 4,
				'type' => 'Commercial',
				'start_date' => '2024-04-01',
				'end_date' => '2028-01-30',
				'project_value' => '880000000',
				'currency_id' => 2,
				'created_by' => 1,
				'updated_by' => 1,
			],
			[
				'project_id' => 'GBC-1008',
				'project_name' => 'Sharjah Logistics Park',
				'status' => 'on_going',
				'customer_id' => 4,
				'type' => 'Factory',
				'start_date' => '2023-06-15',
				'end_date' => '2026-09-15',
				'project_value' => '410000000',
				'currency_id' => 7,
				'created_by' => 1,
				'updated_by' => 1,
			],
			[
				'project_id' => 'GBC-1009',
				'project_name' => 'Bahrain Pearl Residences',
				'status' => 'on_going',
				'customer_id' => 4,
				'type' => 'Residential',
				'start_date' => '2024-03-10',
				'end_date' => '2027-12-01',
				'project_value' => '290000000',
				'currency_id' => 4,
				'created_by' => 1,
				'updated_by' => 1,
			]
		];

		foreach ($projects as $project) {
			Project::create($project);
		}

		$addresses = [
			[
				'project_id' => 1,
				'location' => 'Downtown Dubai',
				'city' => 'Dubai',
				'state' => 'Dubai',
				'country' => 'UAE',
			],
			[
				'project_id' => 1,
				'location' => 'King Abdullah Road',
				'city' => 'Riyadh',
				'state' => 'Riyadh',
				'country' => 'Saudi Arabia',
			],
			[
				'project_id' => 1,
				'location' => 'Lusail City',
				'city' => 'Doha',
				'state' => 'Doha',
				'country' => 'Qatar',
			],
			[
				'project_id' => 2,
				'location' => 'Airport Heights',
				'city' => 'Muscat',
				'state' => 'Muscat',
				'country' => 'Oman',
			],
			[
				'project_id' => 2,
				'location' => 'Corniche Road',
				'city' => 'Jeddah',
				'state' => 'Makkah',
				'country' => 'Saudi Arabia',
			],
			[
				'project_id' => 2,
				'location' => 'Al Dhafra Industrial Area',
				'city' => 'Abu Dhabi',
				'state' => 'Abu Dhabi',
				'country' => 'UAE',
			],
			[
				'project_id' => 3,
				'location' => 'Sharq Business District',
				'city' => 'Kuwait City',
				'state' => 'Capital',
				'country' => 'Kuwait',
			],
			[
				'project_id' => 3,
				'location' => 'Industrial Area 12',
				'city' => 'Sharjah',
				'state' => 'Sharjah',
				'country' => 'UAE',
			],
			[
				'project_id' => 3,
				'location' => 'Reef Island',
				'city' => 'Manama',
				'state' => 'Capital',
				'country' => 'Bahrain',
			],
			[
				'project_id' => 4,
				'location' => 'West Bay',
				'city' => 'Doha',
				'state' => 'Doha',
				'country' => 'Qatar',
			],
			[
				'project_id' => 5,
				'location' => 'Creek Harbour',
				'city' => 'Dubai',
				'state' => 'Dubai',
				'country' => 'UAE',
			],
			[
				'project_id' => 6,
				'location' => 'Raysut Industrial Area',
				'city' => 'Salalah',
				'state' => 'Dhofar',
				'country' => 'Oman',
			],
		];

		foreach ($addresses as $address) {
			ProjectLocation::create($address);
		}

		$mainCategory = [
			[
				'parent_id' => null,
				'name' => 'Cement & Concrete',
				'description' => 'Cement types and concrete products',
				'code_prefix' => 'CEM',
				'starting_serial_no' => 1000
			],
			[
				'parent_id' => null,
				'name' => 'Steel & Metals',
				'description' => 'Structural steel, reinforcement bars, and metals',
				'code_prefix' => 'STL',
				'starting_serial_no' => 2000
			],
			[
				'parent_id' => null,
				'name' => 'Bricks & Blocks',
				'description' => 'Clay bricks, concrete blocks, and masonry units',
				'code_prefix' => 'BRK',
				'starting_serial_no' => 3000
			],
			[
				'parent_id' => null,
				'name' => 'Electrical',
				'description' => 'Electrical fittings, wiring, and accessories',
				'code_prefix' => 'ELE',
				'starting_serial_no' => 4000
			],
			[
				'parent_id' => null,
				'name' => 'Plumbing',
				'description' => 'Pipes, valves, sanitary fittings',
				'code_prefix' => 'PLB',
				'starting_serial_no' => 5000
			],
			[
				'parent_id' => null,
				'name' => 'Paints & Finishes',
				'description' => 'Paints, coatings, finishes, and protective layers',
				'code_prefix' => 'PNT',
				'starting_serial_no' => 6000
			],
			[
				'parent_id' => null,
				'name' => 'Wood & Carpentry',
				'description' => 'Timber, plywood, doors, and carpentry materials',
				'code_prefix' => 'WOD',
				'starting_serial_no' => 7000
			],
			[
				'parent_id' => null,
				'name' => 'Glass & Aluminum',
				'description' => 'Glass panels, windows, and aluminum sections',
				'code_prefix' => 'GLS',
				'starting_serial_no' => 8000
			],
			[
				'parent_id' => null,
				'name' => 'Flooring & Tiles',
				'description' => 'Ceramic tiles, marble, granite, vinyl flooring',
				'code_prefix' => 'FLR',
				'starting_serial_no' => 9000
			],
			[
				'parent_id' => null,
				'name' => 'Mechanical',
				'description' => 'HVAC, pumps, motors, and mechanical equipment',
				'code_prefix' => 'MEC',
				'starting_serial_no' => 10000
			]
		];
		$subCategory = [
			[
				'parent_id' => 1,
				'name' => 'Portland Cement',
				'description' => 'Standard cement for general construction',
			],
			[
				'parent_id' => 1,
				'name' => 'Ready-Mix Concrete',
				'description' => 'Pre-mixed concrete delivered to site',
			],
			[
				'parent_id' => 1,
				'name' => 'White Cement',
				'description' => 'Used for decorative finishes',
			],
			[
				'parent_id' => 1,
				'name' => 'Rapid Hardening Cement',
				'description' => 'High early strength cement',
			],
			[
				'parent_id' => 2,
				'name' => 'Reinforcement Bars',
				'description' => 'TMT bars used in structural reinforcement',
			],
			[
				'parent_id' => 3,
				'name' => 'Structural Steel',
				'description' => 'I-beams, H-beams, angles, channels',
			],
			[
				'parent_id' => 3,
				'name' => 'Stainless Steel',
				'description' => 'Corrosion-resistant steel sections',
			],
			[
				'parent_id' => 4,
				'name' => 'Clay Bricks',
				'description' => 'Traditional burnt clay bricks',
			],
			[
				'parent_id' => 4,
				'name' => 'Concrete Blocks',
				'description' => 'Hollow & solid concrete masonry blocks',
			],
			[
				'parent_id' => 4,
				'name' => 'AAC Blocks',
				'description' => 'Autoclaved aerated lightweight blocks',
			],
			[
				'parent_id' => 5,
				'name' => 'Wires & Cables',
				'description' => 'Copper and aluminum cables',
			],
			[
				'parent_id' => 5,
				'name' => 'Switches & Sockets',
				'description' => 'Modular and industrial switches',
			],
			[
				'parent_id' => 5,
				'name' => 'Distribution Boards',
				'description' => 'Panels for power distribution',
			],
			[
				'parent_id' => 5,
				'name' => 'PVC Pipes',
				'description' => 'Plastic pipes for water supply/drainage',
			],
			[
				'parent_id' => 5,
				'name' => 'GI Pipes',
				'description' => 'Galvanized iron pipes',
			],
			[
				'parent_id' => 5,
				'name' => 'Sanitary Fixtures',
				'description' => 'Wash basins, WC, urinals',
			],
			[
				'parent_id' => 6,
				'name' => 'Interior Paints',
				'description' => 'Emulsion paints for walls & ceilings',
			],
			[
				'parent_id' => 6,
				'name' => 'Exterior Paints',
				'description' => 'Weather-resistant paints',
			],
			[
				'parent_id' => 6,
				'name' => 'Protective Coatings',
				'description' => 'Epoxy, waterproofing, anti-rust coatings',
			],
			[
				'parent_id' => 7,
				'name' => 'Plywood',
				'description' => 'Multi-layered wood sheets',
			],
			[
				'parent_id' => 7,
				'name' => 'Timber',
				'description' => 'Structural and decorative timber',
			],
			[
				'parent_id' => 7,
				'name' => 'Doors & Windows',
				'description' => 'Wooden doors, window frames',
			]
		];

		foreach ($mainCategory as $category) {
			MaterialMasterCategory::create($category);
		}
		foreach ($subCategory as $category) {
			MaterialMasterCategory::create($category);
		}

		$brand = [
			[
				'name' => 'Lafarge',
				'description' => 'Global leader in building materials (cement & aggregates)',
			],
			[
				'name' => 'UltraTech',
				'description' => 'Major cement producer in Middle East & India',
			],
			[
				'name' => 'Emirates Steel',
				'description' => 'UAE-based steel manufacturer',
			],
			[
				'name' => 'Tata Steel',
				'description' => 'International steel & reinforcement supplier',
			],
			[
				'name' => 'RAK Ceramics',
				'description' => 'Tiles, ceramics, and sanitaryware producer',
			],
			[
				'name' => 'Dulux Paints',
				'description' => 'Leading decorative and industrial paint brand',
			],
			[
				'name' => 'Jotun Paints',
				'description' => 'Middle East leader in paints and coatings',
			],
			[
				'name' => 'Kohler',
				'description' => 'Premium plumbing and sanitaryware brand',
			],
			[
				'name' => 'Grohe',
				'description' => 'German plumbing fixtures and faucets',
			],
			[
				'name' => 'Bosch',
				'description' => 'Tools, mechanical equipment, and motors',
			],
			[
				'name' => 'Daikin',
				'description' => 'Japanese HVAC and cooling systems',
			],
			[
				'name' => 'Hitachi',
				'description' => 'Heavy machinery, motors, and construction tools',
			],
			[
				'name' => 'Almarai',
				'description' => 'Commercial-grade packaging & supply brand',
			],
			[
				'name' => 'Hyundai Engg.',
				'description' => 'Vehicles, cranes, and equipment',
			],
			[
				'name' => 'Caterpillar',
				'description' => 'Heavy equipment and machinery',
			]
		];

		foreach ($brand as $brandData) {
			MaterialBrand::create($brandData);
		}

		$materials = [
			[
				'item_code' => 'CEM-1000',
				'main_category_id' => 1,
				'sub_category_id' => 11,
				'item_type' => 'Construction Material',
				'name' => 'Portland Cement 50kg',
				'brand_id' => 1,
				'model' => 'Lafarge Cement OPC-50',
				'uom_id' => 1,
				'description' => 'Standard cement for construction',
				'opening_stock_qty' => 200,
				'unit_price' => 18.5,
				'currency_id' => 1,
				'dimension_unit' => 'cm',
				'dimension_length' => 60,
				'dimension_width' => 40,
				'dimension_height' => 12,
				'weight_unit' => 'kg',
				'weight' => 50,
				'color' => 'Grey',
				'size' => null,
				'size_unit' => null,
				'packaging_details' => '50kg bags',
				'specification_desc' => 'ASTM C150 compliant',
				'country' => 'UAE',
				'storage_details' => 'Warehouse A',
			],
			[
				'item_code' => 'CEM-1001',
				'main_category_id' => 1,
				'sub_category_id' => 13,
				'item_type' => 'Construction Material',
				'name' => 'White Cement 40kg',
				'brand_id' => 2,
				'model' => 'UltraTech WC-40',
				'uom_id' => 1,
				'description' => 'Decorative cement',
				'opening_stock_qty' => 150,
				'unit_price' => 22,
				'currency_id' => 1,
				'dimension_unit' => 'cm',
				'dimension_length' => 55,
				'dimension_width' => 35,
				'dimension_height' => 12,
				'weight_unit' => 'kg',
				'weight' => 40,
				'color' => 'White',
				'size' => null,
				'size_unit' => null,
				'packaging_details' => '40kg bags',
				'specification_desc' => 'IS 8042 Compliant',
				'country' => 'India',
				'storage_details' => 'Warehouse B',
			],
			[
				'item_code' => 'CEM-1002',
				'main_category_id' => 1,
				'sub_category_id' => 12,
				'item_type' => 'Construction Material',
				'name' => 'Ready-Mix Concrete M25',
				'brand_id' => 1,
				'model' => 'Lafarge RMX-M25',
				'uom_id' => 3,
				'description' => 'Pre-mixed concrete grade M25',
				'opening_stock_qty' => 50,
				'unit_price' => 290,
				'currency_id' => 1,
				'dimension_unit' => 'm',
				'dimension_length' => null,
				'dimension_width' => null,
				'dimension_height' => null,
				'weight_unit' => 'ton',
				'weight' => 2.4,
				'color' => 'Grey',
				'size' => null,
				'size_unit' => null,
				'packaging_details' => 'Transit Mixer',
				'specification_desc' => 'BS 8500 Compliant',
				'country' => 'UAE',
				'storage_details' => 'On-site plant',
			],
			[
				'item_code' => 'STL-2000',
				'main_category_id' => 2,
				'sub_category_id' => 15,
				'item_type' => 'Steel & Metals',
				'name' => 'TMT Rebar 16mm',
				'brand_id' => 3,
				'model' => 'Emirates Steel TMT-16',
				'uom_id' => 1,
				'description' => 'High strength TMT reinforcement',
				'opening_stock_qty' => 75,
				'unit_price' => 2100,
				'currency_id' => 1,
				'dimension_unit' => 'm',
				'dimension_length' => 12,
				'dimension_width' => 0.016,
				'dimension_height' => null,
				'weight_unit' => 'ton',
				'weight' => 1,
				'color' => 'Grey',
				'size' => 16,
				'size_unit' => 'mm',
				'packaging_details' => 'Bundle of 10',
				'specification_desc' => 'Fe500D Standard',
				'country' => 'UAE',
				'storage_details' => 'Yard A',
			],
			[
				'item_code' => 'STL-2001',
				'main_category_id' => 2,
				'sub_category_id' => 15,
				'item_type' => 'Steel & Metals',
				'name' => 'Structural I-Beam 200mm',
				'brand_id' => 4,
				'model' => 'Tata Steel I200',
				'uom_id' => 1,
				'description' => 'I-beam for structural use',
				'opening_stock_qty' => 40,
				'unit_price' => 950,
				'currency_id' => 1,
				'dimension_unit' => 'm',
				'dimension_length' => 6,
				'dimension_width' => 0.2,
				'dimension_height' => 0.3,
				'weight_unit' => 'kg',
				'weight' => 150,
				'color' => 'Grey',
				'size' => 200,
				'size_unit' => 'mm',
				'packaging_details' => 'Wrapped in steel',
				'specification_desc' => 'ASTM A36',
				'country' => 'India',
				'storage_details' => 'Yard B',
			],
			[
				'item_code' => 'STL-2002',
				'main_category_id' => 2,
				'sub_category_id' => 9,
				'item_type' => 'Steel & Metals',
				'name' => 'Stainless Steel Sheet',
				'brand_id' => 3,
				'model' => 'Emirates Steel SS304',
				'uom_id' => 1,
				'description' => 'Corrosion-resistant SS 304',
				'opening_stock_qty' => 1000,
				'unit_price' => 250,
				'currency_id' => 1,
				'dimension_unit' => 'mm',
				'dimension_length' => 2000,
				'dimension_width' => 1000,
				'dimension_height' => 5,
				'weight_unit' => 'kg',
				'weight' => 50,
				'color' => 'Silver',
				'size' => null,
				'size_unit' => null,
				'packaging_details' => 'Pallet stacked',
				'specification_desc' => 'ASTM A240',
				'country' => 'UAE',
				'storage_details' => 'Warehouse C',
			],
		];
		foreach ($materials as $materialData) {
			MasterMaterial::create($materialData);
		}
	}
}
