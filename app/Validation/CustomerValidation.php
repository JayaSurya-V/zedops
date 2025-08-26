<?php

namespace App\Validation;

use App\Models\Customer;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class CustomerValidation
{
	public function validateCustomerData($data)
	{
		$validator = Validator::make($data, [
			'name' => 'required|string|min:2',
			'phone' => 'required|string|min:10|max:15',
			'email' => 'required|email|unique:customers',
			'address_line1' => 'nullable|string',
			'address_line2' => 'nullable|string',
			'city' => 'nullable|string',
			'state' => 'nullable|string',
			'postal_code' => 'nullable|string',
			'country' => 'nullable|string',
			'dynamic_values' => 'nullable',
		]);

		if ($validator->fails()) {
			throw new ValidationException($validator);
		}
		return $validator->validated();
	}

	public function validateCustomerUpdateData($data)
	{
		$validator = Validator::make($data, [
			'name' => 'required|string|min:2',
			'phone' => 'required|string|min:10|max:15',
			'email' => [
				'required',
				'email',
				function ($attribute, $value, $fail) {
					if (!Customer::where('email', $value)->exists()) {
						$fail('The selected email does not exist.');
					}
				},
			],
			'address_line1' => 'nullable|string|min:5',
			'address_line2' => 'nullable|string',
			'city' => 'nullable|string|min:2',
			'state' => 'nullable|string|min:2',
			'postal_code' => 'nullable|string|min:4',
			'country' => 'nullable|string|min:2',
			'dynamic_values' => 'nullable',
		]);
		if ($validator->fails()) {
			throw new ValidationException($validator);
		}
		return $validator->validated();
	}

	public function validateBulkData(array $data)
	{
		$validator = Validator::make($data, [
			'name' => 'required|string|max:255',
			'email' => 'required|email|unique:customers,email',
			'phone' => 'required|max:255',
			'address_line1' => 'nullable|string|max:255',
			'address_line2' => 'nullable|string|max:255',
			'city' => 'nullable|string|max:255',
			'state' => 'nullable|string|max:255',
			'postal_code' => 'nullable|max:255',
			'country' => 'nullable|string|max:255',
		]);

		if ($validator->fails()) {
			$errorMessage = implode(' ', $validator->errors()->all());
			return "Validation failed for {$data['email']}: $errorMessage";
		}
		return null;
	}
}
