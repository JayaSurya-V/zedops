<?php

namespace Database\Seeders;

use Spatie\Permission\Models\Permission;
use App\Models\PermissionGroup;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PermissionTableSeeder extends Seeder
{
	/**
	 * Run the database seeds.
	 */
	public function run(): void
	{
		$permissions = [
			[
				'name' => 'projects.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Projects')->first()->id,
			],
			[
				'name' => 'projects.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects')->first()->id,
			],
			[
				'name' => 'projects.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects')->first()->id,
			],
			[
				'name' => 'projects.none',
				'permission_group_id' => PermissionGroup::where('name', 'Projects')->first()->id,
			],
			[
				'name' => 'inspection.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Inspection')->first()->id,
			],
			[
				'name' => 'inspection.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Inspection')->first()->id,
			],
			[
				'name' => 'inspection.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Inspection')->first()->id,
			],
			[
				'name' => 'inspection.none',
				'permission_group_id' => PermissionGroup::where('name', 'Inspection')->first()->id,
			],
			[
				'name' => 'inspection_template.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Inspection_Template')->first()->id,
			],
			[
				'name' => 'inspection_template.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Inspection_Template')->first()->id,
			],
			[
				'name' => 'inspection_template.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Inspection_Template')->first()->id,
			],
			[
				'name' => 'inspection_template.none',
				'permission_group_id' => PermissionGroup::where('name', 'Inspection_Template')->first()->id,
			],
			[
				'name' => 'survey_template.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Survey_Template')->first()->id,
			],
			[
				'name' => 'survey_template.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Survey_Template')->first()->id,
			],
			[
				'name' => 'survey_template.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Survey_Template')->first()->id,
			],
			[
				'name' => 'survey_template.none',
				'permission_group_id' => PermissionGroup::where('name', 'Survey_Template')->first()->id,
			],
			[
				'name' => 'incident.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Incident')->first()->id,
			],
			[
				'name' => 'incident.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Incident')->first()->id,
			],
			[
				'name' => 'incident.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Incident')->first()->id,
			],
			[
				'name' => 'incident.none',
				'permission_group_id' => PermissionGroup::where('name', 'Incident')->first()->id,
			],
			[
				'name' => 'documents.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Documents')->first()->id,
			],
			[
				'name' => 'documents.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Documents')->first()->id,
			],
			[
				'name' => 'documents.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Documents')->first()->id,
			],
			[
				'name' => 'documents.none',
				'permission_group_id' => PermissionGroup::where('name', 'Documents')->first()->id,
			],
			[
				'name' => 'directory.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Directory')->first()->id,
			],
			[
				'name' => 'directory.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory')->first()->id,
			],
			[
				'name' => 'directory.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory')->first()->id,
			],
			[
				'name' => 'directory.none',
				'permission_group_id' => PermissionGroup::where('name', 'Directory')->first()->id,
			],
			[
				'name' => 'time_cards.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Time_Cards')->first()->id,
			],
			[
				'name' => 'time_cards.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Time_Cards')->first()->id,
			],
			[
				'name' => 'time_cards.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Time_Cards')->first()->id,
			],
			[
				'name' => 'time_cards.none',
				'permission_group_id' => PermissionGroup::where('name', 'Time_Cards')->first()->id,
			],
			[
				'name' => 'permissions.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Permissions')->first()->id,
			],
			[
				'name' => 'permissions.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Permissions')->first()->id,
			],
			[
				'name' => 'permissions.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Permissions')->first()->id,
			],
			[
				'name' => 'permissions.none',
				'permission_group_id' => PermissionGroup::where('name', 'Permissions')->first()->id,
			],
			[
				'name' => 'company_profile_settings.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Company_Profile_Settings')->first()->id,
			],

			[
				'name' => 'company_profile_settings.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Company_Profile_Settings')->first()->id,
			],
			[
				'name' => 'company_profile_settings.none',
				'permission_group_id' => PermissionGroup::where('name', 'Company_Profile_Settings')->first()->id,
			],
			[
				'name' => 'company_profile_settings.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Company_Profile_Settings')->first()->id,
			],
			[
				'name' => 'request_type_template.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Request_Type_Template')->first()->id,
			],

			[
				'name' => 'request_type_template.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Request_Type_Template')->first()->id,
			],
			[
				'name' => 'request_type_template.none',
				'permission_group_id' => PermissionGroup::where('name', 'Request_Type_Template')->first()->id,
			],
			[
				'name' => 'request_type_template.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Request_Type_Template')->first()->id,
			],
			[
				'name' => 'request_dashboard.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Request_Dashboard')->first()->id,
			],

			[
				'name' => 'request_dashboard.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Request_Dashboard')->first()->id,
			],
			[
				'name' => 'request_dashboard.none',
				'permission_group_id' => PermissionGroup::where('name', 'Request_Dashboard')->first()->id,
			],
			[
				'name' => 'request_dashboard.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Request_Dashboard')->first()->id,
			],
			[
				'name' => 'directory.user.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.user')->first()->id,
			],
			[
				'name' => 'directory.user.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.user')->first()->id,
			],
			[
				'name' => 'directory.user.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.user')->first()->id,
			],
			[
				'name' => 'directory.user.none',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.user')->first()->id,
			],
			[
				'name' => 'directory.employee.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.employee')->first()->id,
			],
			[
				'name' => 'directory.employee.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.employee')->first()->id,
			],
			[
				'name' => 'directory.employee.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.employee')->first()->id,
			],
			[
				'name' => 'directory.employee.none',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.employee')->first()->id,
			],
			[
				'name' => 'directory.vendor.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.vendor')->first()->id,
			],
			[
				'name' => 'directory.vendor.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.vendor')->first()->id,
			],
			[
				'name' => 'directory.vendor.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.vendor')->first()->id,
			],
			[
				'name' => 'directory.vendor.none',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.vendor')->first()->id,
			],
			[
				'name' => 'directory.customer.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.customer')->first()->id,
			],
			[
				'name' => 'directory.customer.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.customer')->first()->id,
			],
			[
				'name' => 'directory.customer.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.customer')->first()->id,
			],
			[
				'name' => 'directory.customer.none',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.customer')->first()->id,
			],
			//
			[
				'name' => 'directory.contractor.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.contractor')->first()->id,
			],
			[
				'name' => 'directory.contractor.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.contractor')->first()->id,
			],
			[
				'name' => 'directory.contractor.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.contractor')->first()->id,
			],
			[
				'name' => 'directory.contractor.none',
				'permission_group_id' => PermissionGroup::where('name', 'Directory.contractor')->first()->id,
			],
			[
				'name' => 'projects.overview.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.overview')->first()->id,
			],
			[
				'name' => 'projects.overview.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.overview')->first()->id,
			],
			[
				'name' => 'projects.overview.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.overview')->first()->id,
			],
			[
				'name' => 'projects.overview.none',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.overview')->first()->id,
			],
			[
				'name' => 'projects.dailylog.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.dailylog')->first()->id,
			],
			[
				'name' => 'projects.dailylog.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.dailylog')->first()->id,
			],
			[
				'name' => 'projects.dailylog.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.dailylog')->first()->id,
			],
			[
				'name' => 'projects.dailylog.none',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.dailylog')->first()->id,
			],
			[
				'name' => 'projects.team.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.team')->first()->id,
			],
			[
				'name' => 'projects.team.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.team')->first()->id,
			],
			[
				'name' => 'projects.team.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.team')->first()->id,
			],
			[
				'name' => 'projects.team.none',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.team')->first()->id,
			],
			[
				'name' => 'projects.schedule.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.schedule')->first()->id,
			],
			[
				'name' => 'projects.schedule.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.schedule')->first()->id,
			],
			[
				'name' => 'projects.schedule.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.schedule')->first()->id,
			],
			[
				'name' => 'projects.schedule.none',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.schedule')->first()->id,
			],
			[
				'name' => 'projects.document.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.document')->first()->id,
			],
			[
				'name' => 'projects.document.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.document')->first()->id,
			],
			[
				'name' => 'projects.document.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.document')->first()->id,
			],
			[
				'name' => 'projects.document.none',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.document')->first()->id,
			],
			[
				'name' => 'projects.analytics.read-only',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.analytics')->first()->id,
			],
			[
				'name' => 'projects.analytics.own-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.analytics')->first()->id,
			],
			[
				'name' => 'projects.analytics.all-data',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.analytics')->first()->id,
			],
			[
				'name' => 'projects.analytics.none',
				'permission_group_id' => PermissionGroup::where('name', 'Projects.analytics')->first()->id,
			],
		];

		foreach ($permissions as $key => $value) {
			$permission = new Permission();
			$permission->name = $value['name'];
			$permission->permission_group_id = $value['permission_group_id'];
			$permission->guard_name = 'web';
			$permission->save();
		}
	}
}
