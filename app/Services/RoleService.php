<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use App\Repository\RoleRepository;

class RoleService
{
	protected $roleRepository;
	public function __construct(RoleRepository $roleRepository)
	{
		$this->roleRepository = $roleRepository;
	}

	public function handleGetAllRoles($param)
	{
		[$start, $end] = explode('-', $param['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		return $this->roleRepository->getAllRoles($start, $limit);
	}
	public function getPermissionMethods($permissions)
	{
		$structured = [];
		foreach ($permissions as $permission) {
			$parts = explode('.', $permission['name']);
			if (count($parts) === 2) {
				$entry = ['section' => $parts[0], 'parent' => null];
			} elseif (count($parts) === 3) {
				$entry = ['section' => $parts[1], 'parent' => $parts[0]];
			}
			if (!in_array($entry, $structured)) {
				$structured[] = $entry;
			}
		}
		return $structured;
	}

	public function buildPermissionsMapping($permissions)
	{
		$mapping = [];
		foreach ($permissions as $permission) {
			$parts = explode('.', $permission['name']);
			if (count($parts) === 2) {
				$mapping[$parts[0]] = $permission['name'];
			} elseif (count($parts) === 3) {
				$mapping[$parts[1]] = $permission['name'];
			}
		}
		return $mapping;
	}
	public function buildPermissionStructure($permissions)
	{
		$structured = [];
		foreach ($permissions as $permission) {
			$parts = explode('.', $permission['name']);

			if (count($parts) === 2) {
				// Main module and permission level
				$module = $parts[0];
				$level = $parts[1];

				if (!isset($structured[$module])) {
					$structured[$module] = [
						'module' => $module,
						'submodules' => [],
						'module-permissions' => [],
					];
				}
				$structured[$module]['module-permissions'][] = $permission['name'];
			} elseif (count($parts) === 3) {
				// Main module, submodule, and permission level
				$module = $parts[0];
				$submodule = $parts[1];
				$level = $parts[2];

				if (!isset($structured[$module])) {
					$structured[$module] = [
						'module' => $module,
						'submodules' => [],
						'module-permissions' => [],
					];
				}

				if (!isset($structured[$module]['submodules'][$submodule])) {
					$structured[$module]['submodules'][$submodule] = [
						'module' => $submodule,
						'module-permissions' => [],
					];
				}

				$structured[$module]['submodules'][$submodule]['module-permissions'][] = $permission['name'];
			}
		}
		return $structured;
	}

	public function createRole($request)
	{
		$validatedData = $request->validate([
			'roleName' => 'required|string|max:255|unique:roles,name',
			'roleStatus' => 'required|string|in:active,inactive',
			'selectedPermissions' => 'required|array',
			'selectedPermissions.projects' => 'required|string|in:projects.none,projects.read-only,projects.own-data,projects.all-data',
			'selectedPermissions.overview' => 'required|string|in:projects.overview.none,projects.overview.read-only,projects.overview.own-data,projects.overview.all-data',
			'selectedPermissions.dailylog' => 'required|string|in:projects.dailylog.none,projects.dailylog.read-only,projects.dailylog.own-data,projects.dailylog.all-data',
			'selectedPermissions.team' => 'required|string|in:projects.team.none,projects.team.read-only,projects.team.own-data,projects.team.all-data',
			'selectedPermissions.schedule' => 'required|string|in:projects.schedule.none,projects.schedule.read-only,projects.schedule.own-data,projects.schedule.all-data',
			'selectedPermissions.document' => 'required|string|in:projects.document.none,projects.document.read-only,projects.document.own-data,projects.document.all-data',
			'selectedPermissions.analytics' => 'required|string|in:projects.analytics.none,projects.analytics.read-only,projects.analytics.own-data,projects.analytics.all-data',
			'selectedPermissions.inspection' => 'required|string|in:inspection.none,inspection.read-only,inspection.own-data,inspection.all-data',
			'selectedPermissions.inspection_template' => 'required|string|in:inspection_template.none,inspection_template.read-only,inspection_template.own-data,inspection_template.all-data',
			'selectedPermissions.incident' => 'required|string|in:incident.none,incident.read-only,incident.own-data,incident.all-data',
			// 'selectedPermissions.request_type_template' => 'required|string|in:request_type_template.none,request_type_template.read-only,request_type_template.own-data,request_type_template.all-data',
			// 'selectedPermissions.request_dashboard' => 'required|string|in:request_dashboard.none,request_dashboard.read-only,request_dashboard.own-data,request_dashboard.all-data',
			'selectedPermissions.company_profile_settings' => 'required|string|in:company_profile_settings.none,company_profile_settings.read-only,company_profile_settings.own-data,company_profile_settings.all-data',
			'selectedPermissions.permissions' => 'required|string|in:permissions.none,permissions.read-only,permissions.own-data,permissions.all-data',
			'selectedPermissions.time_cards' => 'required|string|in:time_cards.none,time_cards.read-only,time_cards.own-data,time_cards.all-data',
			'selectedPermissions.directory' => 'required|string|in:directory.none,directory.read-only,directory.own-data,directory.all-data',
			'selectedPermissions.user' => 'required|string|in:directory.user.none,directory.user.read-only,directory.user.own-data,directory.user.all-data',
			'selectedPermissions.employee' => 'required|string|in:directory.employee.none,directory.employee.read-only,directory.employee.own-data,directory.employee.all-data',
			'selectedPermissions.vendor' => 'required|string|in:directory.vendor.none,directory.vendor.read-only,directory.vendor.own-data,directory.vendor.all-data',
			'selectedPermissions.customer' => 'required|string|in:directory.customer.none,directory.customer.read-only,directory.customer.own-data,directory.customer.all-data',
			'selectedPermissions.contractor' => 'required|string|in:directory.contractor.none,directory.contractor.read-only,directory.contractor.own-data,directory.contractor.all-data',
			'selectedPermissions.documents' => 'required|string|in:documents.none,documents.read-only,documents.own-data,documents.all-data',
			'selectedPermissions.survey_template' => 'required|string|in:survey_template.none,survey_template.read-only,survey_template.own-data,survey_template.all-data',
		]);
		return $this->roleRepository->storeRole($validatedData);
	}
}
