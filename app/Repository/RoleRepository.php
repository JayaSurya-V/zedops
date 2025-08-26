<?php

namespace App\Repository;

use Spatie\Permission\Models\Role;

class RoleRepository
{
	public function getAllRoles($start, $limit)
	{
		return Role::orderByDesc('created_at')->offset($start)->limit($limit)->get();
	}
	public function findRolesById($id)
	{
		return Role::find($id);
	}

	public function findAllRoles()
	{
		return Role::with('permissions')->get();
	}

	public function storeRole($data)
	{
		$role = new Role();
		$role->name = $data['roleName'];
		$role->status = $data['roleStatus'];
		$role->note = $data['roleDescription'] ?? '';
		$role->is_primary = $data['is_primary'] ?? false;
		$role->can_delete = $data['can_delete'] ?? false;
		$role->save();
		$role->syncPermissions($data['selectedPermissions']);
		return $role;
	}
}
