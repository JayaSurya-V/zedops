<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\CustomerService;
use App\Models\Customer;
use Inertia\Inertia;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class CustomerController extends Controller
{
	protected $customerService;
	public function __construct(CustomerService $customerService)
	{
		$this->customerService = $customerService;
	}
	public function index()
	{
		try {
			$customers = $this->customerService->getAllCustomer();
			return response()->json([
				'message' => 'success',
				'status' => true,
				'customers' => $customers,
			]);
		} catch (\Exception $e) {
			Log::error($e);
			return response()->json([
				'message' => $e->getMessage(),
				'status' => false,
				'customers' => [],
			]);
		}
	}

	public function viewCustomers(Request $request)
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		// if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.customer.none')) {
		// 	return redirect()->route('404');
		// }
		return Inertia::render('PeopleManagement/Directory/DirectoryListPage');
	}

	public function customersEntries(Request $request)
	{
		try {
			$params = $request->all() ? $request : ['limit' => '0-10', 'type' => 'customer'];
			$data = $this->customerService->getCustomer($params);
			return response()->json([
				'users' => $data,
			]);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'message' => 'Failed to get customers',
			]);
		}
	}

	public function addCustomer(Request $request)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('directory.customer.none') || $user->hasPermissionTo('directory.customer.read-only')) {
				return redirect()->back()->withErrors([
					'error' => 'You do not have permission to perform this action',
				]);
			}
			$this->customerService->addCustomer($request->all());
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteCustomer($id)
	{
		$this->customerService->deleteCustomer($id);
		return redirect()->back();
	}

	public function archiveCustomer($id)
	{
		$this->customerService->handleArchiveCustomer(['ids' => [$id]]);
		return redirect()->back();
	}

	public function updateCustomer(Request $request, Customer $customer)
	{
		try {
			/** @var \App\Models\User $user */
			$user = Auth::user();
			if ($user->hasPermissionTo('directory.none') || $user->hasPermissionTo('directory.read-only')) {
				return redirect()->route('404');
			}
			$this->customerService->updateCustomer($customer, $request);
			return redirect()->back();
		} catch (\Exception $e) {
			Log::error($e);
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
}
