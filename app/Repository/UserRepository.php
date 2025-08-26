<?php

namespace App\Repository;

use App\Models\CentralUser;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Exception;

class UserRepository
{
	public function storeUser($data, $company_id)
	{
		DB::beginTransaction();
		try {
			$user = User::create([
				'name' => $data['first_name'] . ' ' . $data['last_name'],
				'email' => $data['email'],
				'tenant_id' => tenant()->id,
				'password' => Hash::make('User@123'),
				'employee_id' => $data->id,
				'company_id' => $company_id,
				'employment_type' => $data['employment_type'],
				'convert_by' => Auth::user()->id,
			]);

			$this->storeCentralUser($data);
			DB::commit();
			return $user;
		} catch (Exception $e) {
			DB::rollBack();
			Log::error('Failed to create user: ' . $e->getMessage(), [
				'data' => $data,
			]);
			throw new Exception($e->getMessage());
		}
	}

	public function storeCentralUser($data)
	{
		$tenantId = tenant()->id;
		return DB::connection('central')->transaction(function () use ($data, $tenantId) {


			// Create user
			$centralUser = CentralUser::where('email', $data['email'])->first();
			if ($centralUser) {
				throw new Exception('User already exists in other Organization.');
			}
			return CentralUser::create([
				'tenant_id' => $tenantId,
				'name' => $data['first_name'] . ' ' . $data['last_name'],
				'email' => $data['email'],
				'password' => Hash::make('User@123'),
			]);
		});
	}

	public function findUserWithId($id)
	{
		if (is_array($id)) {
			return User::whereIn('id', $id)->select('id', 'name', 'email')->get();
		}
		return User::findOrFail($id);
	}

	public function findUserNameWithId($id)
	{
		if (is_array($id)) {
			return User::whereIn('id', $id)->pluck('name')->toArray();
		}
	}

	public function fetchUserWithOffset($start, $limit, $param = null)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		$query = User::query();
		if ($user->hasPermissionTo('directory.own-data') || $user->hasPermissionTo('directory.user.own-data')) {
			$query->where('convert_by', $user->id);
		}
		if (isset($param['search'])) {
			$search = $param['search'];
			$query->where('name', 'like', '%' . $search . '%')->orWhere('email', 'like', '%' . $search . '%')->orWhere('employee_id', 'like', '%' . $search . '%');
		}
		return $query->with('roles:id,name')
			->offset($start)
			->limit($limit)
			->orderBy('created_at', 'desc')
			->where('name', '!=', 'Admin')
			->get();
	}

	public function findAllUsers()
	{
		return User::all();
	}
	public function findAllUsersCount()
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		$query = User::query();
		if ($user->hasPermissionTo('directory.own-data') || $user->hasPermissionTo('directory.user.own-data')) {
			$query->where('convert_by', $user->id);
		}
		return $query->where('name', '!=', 'Admin')->count();
	}
}
