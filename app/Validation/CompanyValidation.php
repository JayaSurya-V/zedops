<?php

namespace App\Validation;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class CompanyValidation
{
	public function validateEntityData(array $data, $type)
	{
		$rule = $type ? "|unique:$type" : ' ';
		$validator = Validator::make($data, [
			'email' => "required|email|max:255$rule",
			'name' => 'required|string|max:255',
			'phone' => 'nullable|string|max:50',
			'address' => 'nullable|string',
			'city' => 'nullable|string',
			'country_state' => 'nullable|string',
			'zip' => 'nullable|integer',
			'website' => 'nullable|url|max:255',
			'industry_type' => 'nullable|string',
			'dynamic_values' => 'nullable',
			'material_category' => 'required|array',
		]);

		if ($validator->fails()) {
			throw new ValidationException($validator);
		}
	}

	public function validateEntityUpdateData(array $data)
	{
		$validator = Validator::make($data, [
			'email' => 'required|email|max:255',
			'name' => 'required|string|max:255',
			'phone' => 'nullable|string|max:50',
			'address' => 'nullable|string',
			'city' => 'nullable|string',
			'country_state' => 'nullable|string',
			'zip' => 'nullable|integer',
			'website' => 'nullable|max:255',
			'industry_type' => 'nullable|string',
			'dynamic_values' => 'nullable',
			'material_category' => 'nullable|array',
		]);

		if ($validator->fails()) {
			throw new ValidationException($validator);
		}
	}

	public function validateCompanyData(array $data, $type)
	{
		$rule = $type ? "|unique:$type" : ' ';
		$validator = Validator::make($data, [
			'email' => "required|email|max:255$rule",
			'name' => 'required|string|max:255',
			'subscription_status' => 'nullable|in:Active,Inactive',
			'plan_id' => 'nullable|integer',
			'phone' => 'nullable|string|max:50',
			'address' => 'nullable|string',
			'city' => 'nullable|string',
			'country_state' => 'nullable|string',
			'zip' => 'nullable|integer',
			'website' => 'nullable|url|max:255',
			'logo' => 'nullable|string|max:255',
			'header_image' => 'nullable|string|max:255',
			'industry_type' => 'nullable|string',
			'dynamic_values' => 'nullable',
		]);

		if ($validator->fails()) {
			throw new ValidationException($validator);
		}
	}

	public function validateBulkData(array $data, $type)
	{
		$validator = Validator::make($data, [
			'name' => 'required|string|max:255',
			'email' => "required|email|unique:$type,email",
			'phone' => 'required|max:255',
			'address' => 'nullable|string|max:255',
			'city' => 'nullable|string|max:255',
			'country_state' => 'nullable|string|max:255',
			'zip' => 'nullable|max:255',
			'website' => 'nullable|string|max:255',
			'industry_type' => 'nullable|string|max:255',
		]);

		if ($validator->fails()) {
			$errorMessage = implode(' ', $validator->errors()->all());
			return "Validation failed for {$data['email']}: $errorMessage";
		}
		return null;
	}
}
