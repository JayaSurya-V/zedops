<?php

namespace App\Http\Controllers;

use App\Models\Contractor;
use App\Models\Customer;
use App\Services\EmployeeService;
use App\Services\UserService;
use App\Services\CompanyService;
use App\Services\CustomerService;
use App\Repository\RoleRepository;
use Illuminate\Http\Request;
use App\Models\Employee;
use App\Models\Vendor;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class DirectoryController extends Controller
{

	protected EmployeeService $employeeService;
	protected UserService $userService;
	protected CompanyService $companyService;
	protected CustomerService $customerService;
	protected RoleRepository $roleRepository;
	public function __construct(
		EmployeeService $employeeService,
		UserService $userService,
		CompanyService $companyService,
		CustomerService $customerService,
		RoleRepository $roleRepository,
	) {
		$this->employeeService = $employeeService;
		$this->userService = $userService;
		$this->companyService = $companyService;
		$this->customerService = $customerService;
		$this->roleRepository = $roleRepository;
	}

	public function show(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none')) {
			return redirect()->route('404');
		}
		if ($request['type'] == 'users' && !$user->hasPermissionTo('directory.user.none')) {
			$data = $this->userService->handleListUsers($request->all());
		} elseif ($request['type'] == 'internal' && !$user->hasPermissionTo('directory.employee.none')) {
			$data = $this->employeeService->handleListEmployees($request->all(), null);
		} elseif ($request['type'] == 'contractor' && !$user->hasPermissionTo('directory.contractor.none')) {
			$data = $this->companyService->handleGetCompany($request->all());
		} elseif ($request['type'] == 'vendor' && !$user->hasPermissionTo('directory.vendor.none')) {
			$data = $this->companyService->handleGetCompany($request->all());
		} elseif ($request['type'] == 'customer' && !$user->hasPermissionTo('directory.customer.none')) {
			$data = $this->customerService->getCustomer($request->all());
		}
		$roles = Role::get();
		return Inertia::render('Dashboard/Directory/index', [
			'employee' => $data,
			'currentType' => $request['type'],
			'roles' => $roles,
		]);
	}

	public function viewUsers(Request $request)
	{
		try {
			// /** @var \App\Models\User $user */
			// $user = Auth::user();
			// if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.user.none')) {
			// 	return redirect()->route('404');
			// }
			$params = $request->all() ? $request : ['limit' => '0-10'];
			$data = $this->userService->handleListUsers($params);
			return Inertia::render('PeopleManagement/Directory/DirectoryListPage', [
				'users' => $data,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
	public function usersEntries(Request $request)
	{
		try {
			$params = $request->all() ? $request : ['limit' => '0-10'];
			$data = $this->userService->handleListUsers($params);
			return response()->json([
				'users' => $data,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => 'Failed to get users',
			]);
		}
	}

	public function getVendorsList(Request $request)
	{
		try {
			$data = $this->companyService->handleGetVendor($request);
			return response()->json($data);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => $e->getMessage(),
			]);
		}
	}

	public function getAllUsers(Request $request)
	{
		$params = $request->all() ? $request : ['limit' => '0-10'];
		$data = $this->userService->handleListUsers($params);
		return response()->json([
			'users' => $data,
		]);
	}

	public function archiveEntity($id, Request $request)
	{
		$this->companyService->handleArchiveEntity(['ids' => [$id], 'type' => $request['type']]);
		return redirect()->back();
	}

	public function forceDeleteEntity($id, Request $request)
	{
		try {
			$this->companyService->handleForceDeleteEntity(['ids' => [$id], 'type' => $request['type']]);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function viewEmployees(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.employee.none')) {
				return redirect()->route('404');
			}
			return Inertia::render('PeopleManagement/Directory/DirectoryListPage');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
	public function employeesEntries(Request $request)
	{
		try {
			$params = $request->all() ? $request : ['limit' => '0-10', 'type' => 'internal'];
			$data = $this->employeeService->handleListEmployees($params, null);
			return response()->json([
				'employees' => $data,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => 'Failed to get employees',
			]);
		}
	}

	public function viewContractors(Request $request)
	{
		/** @var \App\Models\User $user */
		// $user = Auth::user();
		// if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.contractor.none')) {
		// 	return redirect()->route('404');
		// }
		return Inertia::render('PeopleManagement/Directory/DirectoryListPage');
	}

	public function entityEntries(Request $request)
	{
		try {
			$params = $request->all() ? $request : ['limit' => '0-10'];
			$data = $this->companyService->handleGetCompany($params);
			return response()->json([
				'entities' => $data,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => 'Failed to get entities',
			]);
		}
	}

	public function viewVendors(Request $request)
	{
		/** @var \App\Models\User $user */
		// $user = Auth::user();
		// if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.vendor.none')) {
		// 	return redirect()->route('404');
		// }
		return Inertia::render('PeopleManagement/Directory/DirectoryListPage');
	}


	public function convertUser($employeeId, Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.read-only')) {
				return redirect()->route('404');
			}
			$this->userService->handleConvertUsers($employeeId, $request['roleId']);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function listEmployees(Request $request, $companyId)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none')) {
			return redirect()->route('404');
		}
		$data = $this->employeeService->handleListEmployees($request->all(), $companyId);
		return Inertia::render('Dashboard/Directory/index', [
			'employee' => $data,
		]);
	}

	public function storeEntity(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('directory.vendor.none') || $user->hasPermissionTo('directory.vendor.read-only') || $user->hasPermissionTo('directory.contractor.none') || $user->hasPermissionTo('directory.contractor.read-only')) {
				return redirect()->back()->withErrors([
					'error' => 'You do not have permission to perform this action',
				]);
			}
			$this->companyService->handleAddEntity($request->all());
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function removeUser($id)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.read-only')) {
			return redirect()->route('404');
		}
		try {
			$this->userService->handleRemoveUser($id);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()
				->back()
				->withErrors([
					'message' => 'Failed to remove user',
				]);
		}
		return redirect()->back();
	}

	public function updateRole(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.read-only')) {
			return redirect()->route('404');
		}
		$this->userService->handleUpdateRole($request);
		return redirect()->back();
	}

	public function store(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('directory.employee.none') || $user->hasPermissionTo('directory.employee.read-only')) {
				return redirect()->back()->withErrors([
					'error' => 'You do not have permission to perform this action',
				]);
			}
			$this->employeeService->handleStoreEmployee($request->all());
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function update(Request $request, Employee $employee)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.read-only')) {
			return redirect()->route('404');
		}

		$this->employeeService->handleUpdateEmployee($employee, $request->all());
		return redirect()->back();
	}

	public function updateContractor(Request $request, Contractor $contractor)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.read-only')) {
			return redirect()->route('404');
		}
		$this->companyService->handleUpdateEntity($request->all());
		return redirect()->back();
	}

	public function updateVendor(Request $request, Vendor $vendor)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.read-only')) {
			return redirect()->route('404');
		}
		$this->companyService->handleUpdateEntity($request->all());
		return redirect()->back();
	}

	public function bulkUploadEmployees(Request $request, $type)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.read-only')) {
			return redirect()->route('404');
		}
		try {
			$result = $this->employeeService->bulkUploadEmployees($request->all(), $type);
			return redirect()
				->back()
				->with([
					'message' => $result,
				]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()
				->back()
				->withErrors($e->getMessage());
		}
	}

	public function downloadTemplate(string $type)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none')) {
			return redirect()->route('404');
		}
		if ($type === 'employees' || $type === 'vendor-employees' || $type === 'contractor-employees') {
			$headers = [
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

			$fields = [
				'john@example.com', // email
				'John', // first_name
				'Doe', // last_name
				'1234567890', // phone
				'Software Engineer', // job_title
				'Engineer', // classification
				'9876543210', // emergency_contact_name
				'spouse', // emergency_contact_relationship
				'1234567890', // emergency_contact_phone
				'PR-4567890', // emp_id
			];
		} elseif ($type === 'contractors' || $type === 'vendors') {
			$headers = [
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

			$fields = [
				'Acme Corp', // name
				'contact@acmecorp.com', // email
				'9876543210', // phone
				'123 Main St', // address
				'New York', // city
				'NY', // country_state
				'10001', // zip
				'https://www.acmecorp.com', // website
				'Manufacturing', // industry_type
			];
		} elseif ($type === 'clients') {
			$headers = ['name', 'email', 'phone', 'address_line1', 'address_line2', 'city', 'state', 'postal_code', 'country'];

			$fields = [
				'John Enterprises', // name
				'contact@johnent.com', // email
				'4561237890', // phone
				'789 Birch St', // address_line1
				'Suite 12', // address_line2
				'Denver', // city
				'CO', // state
				'80201', // postal_code
				'USA', // country
			];
		}

		$response = new StreamedResponse(function () use ($headers, $fields) {
			// Open output stream
			$handle = fopen('php://output', 'w');

			// Add UTF-8 BOM for proper Excel encoding
			fprintf($handle, chr(0xef) . chr(0xbb) . chr(0xbf));

			// Add headers
			fputcsv($handle, $headers);

			// Add example row
			fputcsv($handle, $fields);

			fclose($handle);
		});

		$filename = sprintf('%s_employees_template.csv', $type);

		$response->headers->set('Content-Type', 'text/csv');
		$response->headers->set('Content-Disposition', 'attachment; filename="' . $filename . '"');
		$response->headers->set('Cache-Control', 'max-age=0');
		return $response;
	}

	public function profile($id)
	{
		$user = $this->employeeService->findEmployee($id);
		$roles = $this->roleRepository->findAllRoles();
		return response()->json([
			'user' => $user,
			'roles' => $roles,
		]);
	}

	public function archiveEmployee($id)
	{
		$this->employeeService->handleArchiveEmployee(['ids' => [$id]]);
		return redirect()->back();
	}

	public function forceDeleteEmployee($id)
	{
		try {
			$this->employeeService->handleForceDeleteEmployee(['ids' => [$id]]);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()
				->back()
				->withErrors($e->getMessage());
		}
	}

	public function viewContractorEmployees(Request $request, $companyId)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none')) {
			return redirect()->route('404');
		}
		$company = $this->companyService->handleGetCompanyById($companyId, 'contractor');
		return Inertia::render('PeopleManagement/Directory/ContractorEmployeeListPage', [
			'company' => $company,
		]);
	}

	public function viewContractorEmployeeLists(Request $request, $companyId)
	{
		try {

			$params = $request->all() ? $request : ['limit' => '0-50', 'type' => 'contractor'];
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('directory.none')) {
				return redirect()->route('404');
			}
			$data = $this->employeeService->handleListEmployees($params, $companyId);
			return response()->json([
				'employees' => $data,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => 'Failed to get contractor employees',
			]);
		}
	}

	public function viewVendorEmployees(Request $request, $companyId)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none')) {
			return redirect()->route('404');
		}
		$company = $this->companyService->handleGetCompanyById($companyId, 'vendor');
		return Inertia::render('PeopleManagement/Directory/VendorEmployeeListPage', [
			'company' => $company,
		]);
	}
}
