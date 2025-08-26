<?php

namespace Database\Seeders;

use App\Models\PermissionGroup;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PermissionGroupTableSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function run(): void
	{
		$permission_groups = [
			[
				'name' => 'Projects',
			],
			[
				'name' => 'Inspection',
			],
			[
				'name' => 'Inspection_Template',
			],
			[
				'name' => 'Survey_Template',
			],
			[
				'name' => 'Incident',
			],
			[
				'name' => 'Documents',
			],
			[
				'name' => 'Directory',
			],
			[
				'name' => 'Time_Cards',
			],
			[
				'name' => 'Permissions',
			],
			[
				'name' => 'Company_Profile_Settings',
			],
			[
				'name' => 'Request_Type_Template',
			],
			[
				'name' => 'Request_Dashboard',
			],
			[
				'name' => 'Directory.user',
			],
			[
				'name' => 'Directory.employee',
			],
			[
				'name' => 'Directory.vendor',
			],
			[
				'name' => 'Directory.customer',
			],
			[
				'name' => 'Directory.contractor',
			],
			[
				'name' => 'Projects.overview',
			],
			[
				'name' => 'Projects.dailylog',
			],
			[
				'name' => 'Projects.team',
			],
			[
				'name' => 'Projects.schedule',
			],
			[
				'name' => 'Projects.document',
			],
			[
				'name' => 'Projects.analytics',
			],
		];
		foreach ($permission_groups as $key => $value) {
			$permission_group = new PermissionGroup();
			$permission_group->name = $value['name'];
			$permission_group->save();
		}
	}
}
