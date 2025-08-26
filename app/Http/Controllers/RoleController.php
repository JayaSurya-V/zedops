<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use App\Services\RoleService;

class RoleController extends Controller
{
	protected RoleService $roleService;

	public function __construct(RoleService $roleService)
	{
		$this->roleService = $roleService;
	}
	public function index(Request $request)
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('permissions.none')) {
			return redirect()->route('404');
		}
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];
		$roles = $this->roleService->handleGetAllRoles($param);
		return Inertia::render('PeopleManagement/RolesPermissions/RolesPermissionsListPage', [
			'roles' => $roles,
		]);
	}

	public function show(string $id)
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('permissions.none')) {
			return redirect()->route('404');
		}
		$role = Role::with('permissions')->find($id);
		$permissions = Permission::all();
		return Inertia::render('PeopleManagement/RolesPermissions/CreateEditRolesPermissionsPage', [
			'role' => [
				'roleId' => $role->id,
				'roleName' => $role->name,
				'roleStatus' => $role->status,
				'roleDescription' => $role->note,
				'selectedPermissions' => $this->roleService->buildPermissionsMapping($role->permissions),
			],
			'permissions' => $this->roleService->getPermissionMethods($permissions),
		]);
	}

	public function createRole()
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('permissions.none') || $user->hasPermissionTo('permissions.read-only')) {
			return redirect()->route('404');
		}
		$permissions = Permission::all();
		return Inertia::render('PeopleManagement/RolesPermissions/CreateEditRolesPermissionsPage', [
			'permissions' => $this->roleService->getPermissionMethods($permissions),
		]);
	}

	public function store(Request $request)
	{
		try {
			$user = Auth::user();
			if ($user->hasPermissionTo('permissions.none')) {
				return redirect()->route('404');
			}
			$this->roleService->createRole($request);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateRole(Request $request, string $id)
	{
		// dd($request->all());
		$user = Auth::user();
		if ($user->hasPermissionTo('permissions.none')) {
			return redirect()->route('404');
		}
		$role = Role::find($id);
		$role->name = $request->roleName;
		$role->status = $request->roleStatus;
		$role->note = $request->roleDescription;
		$role->is_primary = $request->is_primary ?? false;
		$role->can_delete = $request->can_delete ?? false;
		$role->save();
		$role->syncPermissions($request->selectedPermissions);
		return redirect()->back();
	}

	public function deleteRole(string $id)
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('permissions.none')) {
			return redirect()->route('404');
		}
		$role = Role::find($id);
		if ($role->users()->exists()) {
			return redirect()->back()->withErrors('error', 'Role is already assigned to users and cannot be deleted.');
		} else {
			$role->delete();
			return redirect()->back()->with('message', 'Role deleted successfully.');
		}
	}
}
