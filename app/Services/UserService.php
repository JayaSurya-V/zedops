<?php

namespace App\Services;

use App\Http\Resources\UserResource;
use App\Mail\UserCreatedMail;
use App\Models\CentralUser;
use App\Repository\EmployeeRepository;
use App\Repository\UserRepository;
use App\Repository\RoleRepository;
use App\Repository\CompanyRepository;
use Exception;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Log;
use Spatie\Permission\Models\Role;
use App\Models\File;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class UserService
{
	protected $employeeRepository;
	protected $userRepository;
	protected $roleRepository;
	protected $companyRepository;

	public function __construct(
		EmployeeRepository $employeeRepository,
		UserRepository $userRepository,
		RoleRepository $roleRepository,
		CompanyRepository $companyRepository,
	) {
		$this->employeeRepository = $employeeRepository;
		$this->userRepository = $userRepository;
		$this->roleRepository = $roleRepository;
		$this->companyRepository = $companyRepository;
	}

	public function handleAddParentFile($user)
	{
		$file = new File();
		$file->name = $user->email;
		$file->is_folder = 1;
		$file->created_by = $user->id;
		$file->updated_by = $user->id;
		$file->makeRoot()->save();
	}

	public function handleConvertUsers(int $employeeId, $roleId)
	{
		$employeeData = $this->employeeRepository->findEmployee($employeeId);
		$user = $this->createNewUser($employeeData);
		$employeeData->user_id = $user->id;
		$employeeData->save();
		$this->handleAddParentFile($user);
		$role = $this->roleRepository->findRolesById($roleId);
		$user->assignRole($role->name);
		return 'User created and role assigned.';
	}

	public function createNewUser($data)
	{
		$company = $this->companyRepository->findCompany($data['company_id'], $data['employment_type']);
		$user = $this->userRepository->storeUser($data, $company->id);
		$token = Password::broker()->createToken($user);
		$user->sendPasswordResetNotification($token);
		return $user;
	}

	public function handleListUsers($request)
	{
		[$start, $end] = $request['limit'] ? explode('-', $request['limit']) : ['0', '10'];

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;

		$userList = $this->userRepository->fetchUserWithOffset($start, $limit, $request);
		if ($userList->isEmpty()) {
			return [];
		}
		return UserResource::collection($userList);
	}

	public function handleUser($id)
	{
		return $this->userRepository->findUserWithId($id);
	}

	public function userGroupByCompany($userList)
	{
		// First filter out users without a company name to improve performance
		$filteredUsers = $userList->filter(function ($user) {
			$hasCompany = match ($user->employment_type) {
				'vendor' => isset($user->vendor['name']),
				'contractor' => isset($user->contractor['name']),
				'internal' => isset($user->company['name']),
				default => false,
			};

			return $hasCompany;
		});

		// Then group the filtered users by company
		return $filteredUsers->groupBy(function ($user) {
			$companyName = match ($user->employment_type) {
				'vendor' => $user->vendor['name'],
				'contractor' => $user->contractor['name'],
				'internal' => $user->company['name'],
				default => null,
			};

			$type = ucfirst($user->employment_type ?? 'unknown');
			return "{$type} - {$companyName}";
		});
	}

	public function handleListGroupedUsers($request)
	{
		[$start, $end] = explode('-', $request['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;

		$userList = $this->userRepository->fetchUserWithOffset($start, $limit);
		$userList = $userList
			->map(function ($user) {
				$user->permissions = $user->getAllPermissions();
				return $user;
			})
			->filter(function ($user) {
				return !$user->permissions->contains('name', 'projects.none');
			});

		if ($userList->isEmpty()) {
			return [];
		}
		$groupedUsers = $this->userGroupByCompany($userList);
		return $groupedUsers;
	}

	public function existingUserSturucture($users)
	{
		return $users->mapWithKeys(function ($user) {
			return [$user->email => $user];
		});
	}

	public function filterExistingUsers($allUsers, $existingUser)
	{
		return array_filter($allUsers, function ($user) use ($existingUser) {
			return !isset($existingUser[$user->email]);
		});
	}

	public function handleRemoveUser($id)
	{
		$user = $this->userRepository->findUserWithId($id);
		$tenantId = tenant()->id;
		if (!$user) {
			throw new Exception('User not found', 404);
		}
		$globalId = $user->global_id;
		DB::connection('central')->transaction(function () use ($tenantId, $globalId) {
			DB::connection('central')->table('tenant_users')
				->where('tenant_id', $tenantId)
				->where('global_user_id', $globalId)
				->delete();

			$stillAttached = DB::connection('central')->table('tenant_users')
				->where('global_user_id', $globalId)
				->exists();

			if (! $stillAttached) {
				CentralUser::on('central')->where('global_id', $globalId)->delete();
			}
		});
		return $user->delete();
	}

	public function handleUpdateRole($request)
	{
		$validatedData = $request->validate([
			'roleId' => 'required|integer',
			'userId' => 'required|integer',
		]);

		$role = $this->roleRepository->findRolesById($validatedData['roleId']);

		$user = $this->userRepository->findUserWithId($validatedData['userId']);
		$user->syncRoles([$role->name]);
		return $user;
	}
}
