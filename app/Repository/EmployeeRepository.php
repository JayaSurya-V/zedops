<?php

namespace App\Repository;

use App\Models\Branch;
use App\Models\Company;
use App\Models\Contractor;
use App\Models\Employee;
use App\Models\Vendor;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class EmployeeRepository
{
	/**
	 * Create an employee with basic details.
	 *
	 * @param array $data
	 * @return Employee
	 */

	public function generateEmployeeId(string $companyId): string
	{
		$companyId = (string) $companyId;
		$companyPrefix = substr($companyId, 0, 4);

		// Get the latest employee ID including soft-deleted records
		$latestEmployee = Employee::withTrashed()
			->where('id', 'LIKE', strtoupper($companyPrefix) . '%')
			->orderBy(DB::raw('LENGTH(id)'), 'desc')
			->orderBy('id', 'desc')
			->first();

		// Extract the numeric part and increment, or start from 1
		if ($latestEmployee) {
			// Make sure we're getting the numeric part correctly
			preg_match('/[A-Z0-9]{4}(\d+)/', $latestEmployee->id, $matches);
			$lastNumber = isset($matches[1]) ? (int) $matches[1] : 0;
			$incrementalId = $lastNumber + 1;
		} else {
			$incrementalId = 1;
		}

		$empId = strtoupper($companyPrefix) . str_pad($incrementalId, 4, '0', STR_PAD_LEFT);

		// Check if this ID already exists, if so, increment until we find a unique one
		while (Employee::withTrashed()->where('id', $empId)->exists()) {
			$incrementalId++;
			$empId = strtoupper($companyPrefix) . str_pad($incrementalId, 4, '0', STR_PAD_LEFT);
		}
		return $empId;
	}
	public function createBasicEmployee(array $data): Employee
	{
		return DB::transaction(callback: function () use ($data) {
			// $empId = $this->generateEmployeeId($data['company_id']);

			return Employee::create(attributes: [
				'first_name' => $data['first_name'],
				'last_name' => $data['last_name'],
				'email' => $data['email'],
				'phone' => $data['phone'],
				'employment_type' => $data['employment_type'],
				'classification' => $data['classification'],
				'emergency_contact_name' => $data['emergency_contact_name'],
				'emergency_contact_relationship' => $data['emergency_contact_relationship'],
				'emergency_contact_phone' => $data['emergency_contact_phone'],
				'branch_id' => $data['branch_id'],
				'company_id' => $data['company_id'],
				'job_title' => $data['job_title'],
				'emp_id' => $data['emp_id'],
				'dynamic_values' =>
				isset($data['dynamic_values']) && !empty($data['dynamic_values']) ? $data['dynamic_values'] : null,

				'created_by' => Auth::user()->id,
			]);
		});
	}

	/**
	 * Update a single field or multiple fields of an employee's profile.
	 *
	 * @param Employee $employee
	 * @param array $data
	 * @return Employee
	 */
	public function updateEmployeeProfile(Employee $employee, array $data): Employee
	{
		$updateData = array_intersect_key(
			$data,
			array_flip([
				'emp_id',
				'first_name',
				'last_name',
				'phone',
				'branch_id',
				'company_id',
				'employment_type',
				'job_title',
				'classification',
				'emergency_contact_name',
				'emergency_contact_relationship',
				'emergency_contact_phone',
				'email',
				'dynamic_values',
			]),
		);
		$employee->update($updateData);

		return $employee;
	}

	public function searchEmployeeById($employeeId)
	{
		return Employee::with('branch')->findOrFail($employeeId);
	}

	public function fetchEmployeeWithOffset($start, $limit, $id)
	{
		$user = Auth::user();
		$query = Employee::offset($start)->limit($limit)->orderBy('created_at', 'desc')->where('first_name', '!=', 'Admin');

		// Check if user can only see their own data
		if (
			$user->hasPermissionTo('directory.own-data') ||
			($user->hasPermissionTo('directory.employee.own-data') && $id)
		) {
			$query->where('created_by', $user->id);
		}

		// Filter by company ID if provided
		if ($id) {
			$query->where('company_id', $id);
		}

		return $query->get();
	}

	public function fetchEmployeeWithType($start, $limit, $type, $id)
	{
		$user = Auth::user();
		$query = Employee::offset($start)
			->limit($limit)
			->where('employment_type', $type)
			->orderBy('id', 'asc')->where('first_name', '!=', 'Admin');

		if ($user->hasPermissionTo('directory.own-data') || $user->hasPermissionTo('directory.employee.own-data')) {
			if ($id) {
				$query->where('company_id', $id);
			} else {
				$query->where('created_by', $user->id);
			}
		} elseif ($id) {
			$query->where('company_id', $id);
		}

		return $query->get();
	}

	public function archiveRecord($ids)
	{
		return Employee::whereIn('id', $ids)->delete();
	}

	public function revertArchive($ids)
	{
		return Employee::onlyTrashed()->whereIn('id', $ids)->restore();
	}

	public function hardDelete($ids)
	{
		return Employee::onlyTrashed()->whereIn('id', $ids)->forceDelete();
	}
	public function forceDelete($ids)
	{
		$employee = Employee::whereIn('id', $ids)->get();
		foreach ($employee as $emp) {
			if ($emp->user_id) {
				throw new \Exception("Cannot delete employee {$emp->first_name} {$emp->last_name} as user exists");
			}
		}
		return Employee::whereIn('id', $ids)->forceDelete();
	}
	public function getTrash()
	{
		return Employee::onlyTrashed()->get();
	}

	public function batchInsert($formattedData)
	{
		return DB::table((new Employee())->getTable())->insert($formattedData);
	}

	public function findEmployee(int $id)
	{
		return Employee::with('company')->findOrFail($id);
	}

	public function findEmployeeById($id)
	{
		$employee = Employee::findOrFail($id);

		// Load the appropriate relationship based on employment type
		switch ($employee->employment_type) {
			case 'vendor':
				$employee->load('vendor');
				break;

			case 'contractor':
				$employee->load('contractor');
				break;

			case 'internal':
				$employee->load('company');
				break;
		}

		return $employee;
	}

	public function findEmployeeWithId($id)
	{
		if (is_array($id)) {
			return Employee::whereIn('id', $id)->select('id', 'email', 'first_name', 'last_name', 'user_id')->get();
		}
		return Employee::findOrFail($id);
	}

	public function getAllEmployees()
	{
		return Employee::with('user')->where('first_name', '!=', 'Admin')->get();
	}

	public function getCompanyId($employmentType, $companyName)
	{
		if (!$employmentType || !$companyName) {
			return null;
		}

		switch ($employmentType) {
			case 'vendor':
				return Vendor::where('name', $companyName)->value('id');
			case 'contractor':
				return Contractor::where('name', $companyName)->value('id');
			case 'internal':
				return Company::where('name', $companyName)->value('id');
			case 'branch':
				return Branch::where('name', $companyName)->value('id');
			default:
				return null;
		}
	}

	public function getAllEmployeesCount()
	{
		$user = Auth::user();
		$query = Employee::query();
		if (
			$user->hasPermissionTo('directory.own-data') ||
			$user->hasPermissionTo('directory.employee.own-data')
		) {
			$query->where('created_by', $user->id);
		}
		return $query->where('first_name', '!=', 'Admin')->where('employment_type', '=', 'internal')->count();
	}
}
