<?php

namespace App\Validation;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class EmployeeValidation
{
	public function validateEmployeeData(array $data)
	{
		$validator = Validator::make($data, [
			'emp_id' => 'required|string|unique:employees,emp_id|max:12',
			'first_name' => 'required|string|max:255|not_in:Admin',
			'last_name' => 'required|string|max:255',
			'email' => 'required|email|unique:employees,email',
			'phone' => 'required|string|max:255',
			'employment_type' => 'required|in:vendor,contractor,internal',
			'classification' => 'nullable|string|max:255',
			'branch_id' => 'nullable|exists:branches,id',
			'company_id' => 'nullable|integer',
			'job_title' => 'nullable|string|max:255',
			'dynamic_values' => 'nullable',
		], [
			'emp_id.unique' => 'Employee ID already exists.',
			'emp_id.max' => 'Employee ID must be at most 12 characters.',
			'first_name.not_in' => 'First name cannot be "Admin".',
		]);

		if ($validator->fails()) {
			throw new ValidationException($validator);
		}
	}

	public function validateEmployeeUpdateData(array $data)
	{
		$validator = Validator::make($data, [
			'emp_id' => 'required|string|max:12|unique:employees,emp_id,' . $data['id'],
			'first_name' => 'string|max:255|not_in:Admin',
			'last_name' => 'string|max:255',
			'email' => 'email|unique:employees,email,' . $data['id'],
			'phone' => 'string|max:255',
			'branch_id' => 'nullable|exists:branches,id',
			'company_id' => 'nullable|integer',
			'employment_type' => 'in:vendor,contractor,internal',
			'job_title' => 'string|nullable|max:255',
			'classification' => 'nullable|string|max:255',
			'emergency_contact_name' => 'nullable|string|max:255',
			'emergency_contact_relationship' => 'nullable|string|max:255',
			'emergency_contact_phone' => 'nullable|string|max:255',
			'dynamic_values' => 'nullable',
		], [
			'emp_id.unique' => 'Employee ID already exists.',
			'emp_id.max' => 'Employee ID must be at most 12 characters.',
			'first_name.not_in' => 'First name cannot be "Admin".',
		]);

		if ($validator->fails()) {
			throw new ValidationException($validator);
		}
	}

	public function validateBulkData(array $data)
	{
		$validator = Validator::make($data, [

			'first_name' => 'string|max:255|not_in:Admin',
			'last_name' => 'string|max:255',
			'email' => 'required|email|unique:employees,email',
			'phone' => 'max:255',
			'emp_id' => 'unique:employees,emp_id|max:12',
			'job_title' => 'string|max:255',
			'classification' => 'nullable|string|max:255',
			'emergency_contact_name' => 'nullable|max:255',
			'emergency_contact_relationship' => 'nullable|max:255',
			'emergency_contact_phone' => 'nullable|max:255',
			'employment_type' => 'in:vendor,contractor,internal',
			'company_id' => 'integer',
			'dynamic_values' => 'nullable',
		], [
			'first_name.not_in' => 'First name cannot be "Admin".',
		]);

		if ($validator->fails()) {
			$errorMessage = implode(' ', $validator->errors()->all());
			return "Validation failed for {$data['email']}: $errorMessage";
		}
		return null;
	}
}
