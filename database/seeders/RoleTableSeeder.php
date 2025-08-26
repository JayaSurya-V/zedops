<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleTableSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function run(): void
	{
		$role = new Role();
		$role->name = 'Admin';
		$role->save();

		$permissions = Permission::get();
		foreach ($permissions as $key => $permission) {
			if (
				$permission->name === 'projects.all-data' ||
				$permission->name === 'documents.all-data' ||
				$permission->name === 'directory.all-data' ||
				$permission->name === 'inspection.all-data' ||
				$permission->name === 'incident.all-data' ||
				$permission->name === 'time_cards.all-data' ||
				$permission->name === 'permissions.all-data' ||
				$permission->name === 'companyprofilesettings.all-data' ||
				$permission->name === 'directory.user.all-data' ||
				$permission->name === 'directory.employee.all-data' ||
				$permission->name === 'directory.vendor.all-data' ||
				$permission->name === 'directory.customer.all-data' ||
				$permission->name === 'directory.contractor.all-data' ||
				$permission->name === 'projects.overview.all-data' ||
				$permission->name === 'projects.dailylog.all-data' ||
				$permission->name === 'projects.team.all-data' ||
				$permission->name === 'projects.schedule.all-data' ||
				$permission->name === 'projects.document.all-data' ||
				$permission->name === 'projects.analytics.all-data'
			) {
				$role->givePermissionTo($permission->name);
			}
		}
	}
}
