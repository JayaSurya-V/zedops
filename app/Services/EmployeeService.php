<?php

namespace App\Services;

use App\Http\Resources\EmployeeResource;
use App\Models\Employee;
use Exception;
use App\Imports\EmployeesImport;
use App\Repository\EmployeeRepository;
use App\Validation\EmployeeValidation;
use App\Validation\CompanyValidation;
use App\Validation\CustomerValidation;
use App\Repository\CompanyRepository;
use App\Repository\CustomerRepository;
use Maatwebsite\Excel\Facades\Excel;
use Maatwebsite\Excel\HeadingRowImport;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class EmployeeService
{
	protected $employeeRepository;
	protected $employeeValidation;
	protected $companyValidation;
	protected $companyRepository;
	protected $customerValidation;
	protected $customerRepository;
	public function __construct(
		EmployeeRepository $employeeRepository,
		EmployeeValidation $employeeValidation,
		CompanyValidation $companyValidation,
		CompanyRepository $companyRepository,
		CustomerValidation $customerValidation,
		CustomerRepository $customerRepository,
	) {
		$this->employeeRepository = $employeeRepository;

		$this->employeeValidation = $employeeValidation;
		$this->companyValidation = $companyValidation;
		$this->companyRepository = $companyRepository;
		$this->customerValidation = $customerValidation;
		$this->customerRepository = $customerRepository;
	}
	public function handleStoreEmployee(array $data)
	{
		$this->employeeValidation->validateEmployeeData($data);
		return $this->employeeRepository->createBasicEmployee($data);
	}

	public function handleUpdateEmployee($employee, array $data)
	{
		$this->employeeValidation->validateEmployeeUpdateData($data);
		return $this->employeeRepository->updateEmployeeProfile($employee, $data);
	}
	public function handleEmployee($id)
	{
		$employee = $this->employeeRepository->findEmployeeById($id);

		if (!$employee) {
			return null;
		}

		// Load relationship based on employment type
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

	public function findEmployee($id): Employee
	{
		$employee = $this->employeeRepository->searchEmployeeById($id);

		if ($employee->user_id) {
			$employee->load([
				'user' => function ($query) {
					$query->with('roles:id,name');
				},
			]);
		}

		switch ($employee->employment_type) {
			case 'vendor':
				$employee->load([
					'vendor' => function ($query) {
						$query->whereNotNull('id');
					},
				]);
				break;

			case 'contractor':
				$employee->load([
					'contractor' => function ($query) {
						$query->whereNotNull('id');
					},
				]);
				break;

			case 'internal':
				$employee->load([
					'company' => function ($query) {
						$query->whereNotNull('id');
					},
				]);
				break;
		}
		return $employee;
	}

	public function handleListEmployees($request, $id)
	{
		[$start, $end] = explode('-', $request['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;

		if (isset($request['type']) && $request['type']) {
			$employeeList = $this->employeeRepository->fetchEmployeeWithType($start, $limit, $request['type'], $id);
		} else {
			$employeeList = $this->employeeRepository->fetchEmployeeWithOffset($start, $limit, $id);
		}
		if ($employeeList->isEmpty()) {
			return [];
		}
		return EmployeeResource::collection($employeeList);
	}

	public function handleArchiveEmployee($request): mixed
	{
		$archiveEmployees = $this->employeeRepository->archiveRecord($request['ids']);
		if ($archiveEmployees === 0) {
			throw new Exception('employees not found', 404);
		}
		return $archiveEmployees;
	}

	public function handleForceDeleteEmployee($request): mixed
	{
		return $this->employeeRepository->forceDelete($request['ids']);
	}

	public function handleRestoreEmployee($request)
	{
		$restoredEmployees = $this->employeeRepository->revertArchive($request['ids']);
		if ($restoredEmployees === 0) {
			throw new Exception('employee not found', 404);
		}
		return $restoredEmployees;
	}

	public function handlePermanentlyDeleteEmployees($request)
	{
		$deletedEmployees = $this->employeeRepository->hardDelete($request['ids']);
		if ($deletedEmployees === 0) {
			throw new Exception('employee not found', 404);
		}
		return $deletedEmployees;
	}

	public function handleViewTrashedEmployees()
	{
		$trashedEmployees = $this->employeeRepository->getTrash();
		if ($trashedEmployees->isEmpty()) {
			throw new Exception('employee not found', 404);
		}
		return $trashedEmployees;
	}

	public function handleGetAllEmployees()
	{
		$employees = $this->employeeRepository->getAllEmployees();
		Log::info($employees);
		if ($employees->isEmpty()) {
			throw new Exception('employee not found', 404);
		}
		return $employees;
	}

	private function insertEmployees(
		$chunk,
		$companyId,
		$employmentType,
		&$validationErrors,
		&$formattedDataLength,
	) {
		$seenEmails = [];
		$formattedData = array_filter(
			array_map(function ($row) use ($companyId, $employmentType, &$validationErrors, &$empId, &$seenEmails) {
				if (!isset($companyId) || !$companyId) {
					$validationErrors[] = [
						'record' => $row,
						'error' => "Invalid company for employment type '{$employmentType}'.",
					];
					return null;
				}

				$email = strtolower(trim($row[0] ?? '')); // Normalize email (lowercase + trim)

				if (empty($email)) {
					$validationErrors[] = [
						'record' => $row,
						'error' => "Email is missing.",
					];
					return null;
				}

				if (in_array($email, $seenEmails)) {
					$validationErrors[] = [
						'record' => $row,
						'error' => "Duplicate email '{$email}' found in the same chunk.",
					];
					return null;
				}

				$seenEmails[] = $email;

				$employmentTypeMap = [
					'contractor-employees' => 'contractor',
					'vendor-employees' => 'vendor',
					'employees' => 'internal',
				];

				$employmentTypeFinal = $employmentTypeMap[$employmentType] ?? $employmentType;

				$employee = [
					'email' => $email,
					'first_name' => $row[1] ?? '',
					'last_name' => $row[2] ?? '',
					'phone' => $row[3] ?? '',
					'job_title' => $row[4] ?? '',
					'classification' => $row[5] ?? '',
					'emergency_contact_name' => $row[6] ?? '',
					'emergency_contact_relationship' => $row[7] ?? '',
					'emergency_contact_phone' => $row[8] ?? '',
					'employment_type' => $employmentTypeFinal ?? 'internal',
					'company_id' => $companyId,
					'emp_id' => $row[9] ?? '',
					'created_by' => Auth::user()->id,
				];

				$empId++;

				$error = $this->employeeValidation->validateBulkData($employee);
				Log::info('validation data');
				Log::info($error);
				if ($error) {
					$validationErrors[] = [
						'record' => $employee,
						'error' => $error,
					];
					return null;
				}
				Log::info(json_encode($employee));
				return $employee;
			}, $chunk)
		);
		Log::info(json_encode($formattedData));
		$formattedDataLength += count($formattedData);
		if (!empty($formattedData)) {
			Log::info('inserting data');
			return $this->employeeRepository->batchInsert($formattedData);
		}
	}

	private function insertEntity($chunk, $employmentType, &$validationErrors, &$formattedDataLength)
	{
		$formattedData = array_filter(
			array_map(function ($row) use ($employmentType, &$validationErrors, &$empId) {
				$entity = [
					'name' => $row[0] ?? null,
					'email' => $row[1] ?? null,
					'phone' => $row[2] ?? null,
					'address' => $row[3] ?? null,
					'city' => $row[4] ?? null,
					'country_state' => $row[5] ?? null,
					'zip' => $row[6] ?? null,
					'website' => $row[7] ?? null,
					'industry_type' => $row[8] ?? null,
					'created_by' => Auth::user()->id,
				];
				$error = $this->companyValidation->validateBulkData($entity, $employmentType);
				Log::info('validation error');
				Log::info($error);
				if ($error) {
					$validationErrors[] = [
						'record' => $entity,
						'error' => $error,
					];
					return null;
				}
				Log::info($entity);
				return $entity;
			}, $chunk),
		);
		Log::info($formattedData);
		$formattedDataLength += count($formattedData);
		if (!empty($formattedData)) {
			Log::info('inserting data');
			return $this->companyRepository->batchInsert($formattedData, $employmentType);
		}
	}

	private function insertCustomer($chunk, &$validationErrors, &$formattedDataLength)
	{
		$formattedData = array_filter(
			array_map(function ($row) use (&$validationErrors) {
				$customer = [
					'name' => $row[0] ?? null,
					'email' => $row[1] ?? null,
					'phone' => $row[2] ?? null,
					'address_line1' => $row[3] ?? null,
					'address_line2' => $row[4] ?? null,
					'city' => $row[5] ?? null,
					'state' => $row[6] ?? null,
					'postal_code' => $row[7] ?? null,
					'country' => $row[8] ?? null,
					'created_by' => Auth::user()->id,
				];

				$error = $this->customerValidation->validateBulkData($customer);
				Log::info('validation error');
				Log::info($error);
				if ($error) {
					$validationErrors[] = [
						'record' => $customer,
						'error' => $error,
					];
					return null;
				}
				Log::info($customer);
				return $customer;
			}, $chunk),
		);
		Log::info($formattedData);
		$formattedDataLength += count($formattedData);
		if (!empty($formattedData)) {
			Log::info('inserting data');

			return $this->customerRepository->batchInsert($formattedData);
		}
	}

	private function bulkInsertEmployees($bulkData, $companyId, $employmentType)
	{
		$dataRows = $bulkData->slice(1)->values()->toArray();
		$chunkSize = 200;

		$chunks = array_chunk($dataRows, $chunkSize);
		$validationErrors = [];
		$formattedDataLength = 0;
		foreach ($chunks as $chunk) {
			if (
				$employmentType === 'employees' ||
				$employmentType === 'contractor-employees' ||
				$employmentType === 'vendor-employees'
			) {
				$this->insertEmployees(
					$chunk,
					$companyId,
					$employmentType,
					$validationErrors,
					$formattedDataLength,
				);
			} elseif ($employmentType === 'contractors' || $employmentType === 'vendors') {
				$this->insertEntity($chunk, $employmentType, $validationErrors, $formattedDataLength);
			} elseif ($employmentType === 'clients') {
				$this->insertCustomer($chunk, $validationErrors, $formattedDataLength);
			}

			return [
				'message' => $formattedDataLength . ' ' . $employmentType . ' uploaded successfully',
				'failed' => $validationErrors,
			];
		}
	}

	protected $requiredHeaders = [
		'email',
		'first_name',
		'last_name',
		'phone',
		'job_title',
		'classification',
		'emergency_contact_name',
		'emergency_contact_relationship',
		'emergency_contact_phone',
		'emp_id',

	];

	protected $entityHeaders = [
		'name',
		'email',
		'phone',
		'address',
		'city',
		'country_state',
		'zip',
		'website',
		'industry_type',
	];

	protected $customerHeaders = [
		'name',
		'email',
		'phone',
		'address_line1',
		'address_line2',
		'city',
		'state',
		'postal_code',
		'country',
	];

	public function bulkUploadEmployees($request, $type)
	{
		$request = collect($request);
		if (!$request->has('file')) {
			throw new Exception('Missing required parameters and type are required');
		}
		$companyId = $request['company_id'] ?? null;
		$file = $request['file'];

		if ($file->getMimeType() === 'text/csv' || $file->getClientOriginalExtension() === 'csv') {
			config(['excel.imports.heading_row' => true]);
		}
		$headings = (new HeadingRowImport())->toArray($file)[0][0];
		if ($type === 'employees' || $type === 'contractor-employees' || $type === 'vendor-employees') {
			if ($headings !== $this->requiredHeaders) {
				throw new Exception('please check the uploaded file headers or download the template');
			}
		} elseif ($type === 'contractors' || $type === 'vendors') {
			if ($headings !== $this->entityHeaders) {
				throw new Exception('please check the uploaded file headers or download the template');
			}
		} elseif ($type === 'clients') {
			if ($headings !== $this->customerHeaders) {
				throw new Exception('please check the uploaded file headers or download the template');
			}
		}
		$import = new EmployeesImport();
		Excel::import($import, $file);

		$employeeData = $import->rows;
		if ($employeeData->isEmpty() || $employeeData->count() < 2) {
			throw new Exception('The file is empty or invalid.');
		}
		return $this->bulkInsertEmployees($employeeData, $companyId, $type);
	}
}
