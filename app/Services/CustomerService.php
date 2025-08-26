<?php

namespace App\Services;

use App\Models\Customer;
use App\Repository\CustomerRepository;
use App\Validation\CustomerValidation;
use Exception;

class CustomerService {
	protected CustomerRepository $customer;
	protected CustomerValidation $customerValidation;

	public function __construct(CustomerRepository $customer, CustomerValidation $customerValidation) {
		$this->customer = $customer;
		$this->customerValidation = $customerValidation;
	}

	public function getCustomer($request) {
		[$start, $end] = explode('-', $request['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		return $this->customer->getAll($start, $limit);
	}

	public function getAllCustomer() {
		return $this->customer->getAllCustomer();
	}

	public function addCustomer($request) {
		$validatedData = $this->customerValidation->validateCustomerData($request);
		if (isset($request['dynamic_values']) && is_array($request['dynamic_values'])) {
			$validatedData['dynamic_values'] = json_encode($request['dynamic_values']);
		}
		$validatedData['created_by'] = auth()->id();
		return $this->customer->store($validatedData);
	}

	public function deleteCustomer($id) {
		$customer = $this->customer->find($id);
		return $customer->forceDelete();
	}

	public function updateCustomer($customer, $data) {
		$validatedData = $data->validate([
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
		], [
			'phone.max' => 'The phone number must not be greater than 15 characters.',
		]);
		return $this->customer->findAndUpdateCustomer($validatedData, $customer);
	}

	public function handleArchiveCustomer($request): mixed {
		$archiveCustomers = $this->customer->archiveRecord($request['ids']);
		if ($archiveCustomers === 0) {
			throw new Exception('customers not found', 404);
		}
		return $archiveCustomers;
	}
}
