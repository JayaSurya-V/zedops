<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Services\SettingsService;
use App\Services\UserService;
use App\Services\EmployeeService;
use App\Models\Company;
use App\Models\User;
use App\Services\CorrespondenceService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class SettingsController extends Controller
{
	protected $settingsService;
	protected $userService;
	protected $employeeService;
	protected $correspondenceService;

	public function __construct(
		SettingsService $settingsService,
		UserService $userService,
		EmployeeService $employeeService,
		CorrespondenceService $correspondenceService,
	) {
		$this->settingsService = $settingsService;
		$this->userService = $userService;
		$this->employeeService = $employeeService;
		$this->correspondenceService = $correspondenceService;
	}
	public function index()
	{
		$user = Auth::user();
		$company = Company::first(); // Assuming you have a Company model

		return Inertia::render('Settings/Index', [
			'userData' => [
				'name' => $user->name,
				'email' => $user->email,
				'phone' => $user->phone,
				'position' => $user->position,
				'department' => $user->department,
			],
			'companyData' => [
				'name' => $company->name,
				'email' => $company->email,
				'phone' => $company->phone,
				'address' => $company->address,
				'website' => $company->website,
				'description' => $company->description,
			],
		]);
	}

	public function updateCompanyProfile(Request $request)
	{
		$validated = $request->validate([
			'name' => 'required|string|max:255',
			'email' => 'required|email|max:255',
			'phone' => 'required|string|max:20',
			'address' => 'required|string|max:500',
			'website' => 'required|url|max:255',
			'description' => 'required|string|max:1000',
		]);

		$company = Company::first();
		$company->update($validated);

		return redirect()->back()->with('success', 'Company profile updated successfully');
	}

	public function updateUserProfile(Request $request)
	{
		$validated = $request->validate([
			'name' => 'required|string|max:255',
			'email' => 'required|email|max:255',
			'phone' => 'required|string|max:20',
			'position' => 'required|string|max:255',
			'department' => 'required|string|max:255',
		]);

		$user = Auth::user();
		$user->update($validated);

		return redirect()->back()->with('success', 'User profile updated successfully');
	}

	public function updateApplicationSettings(Request $request)
	{
		$validated = $request->validate([
			'projectUpdates' => 'boolean',
			'taskAssignments' => 'boolean',
			'dailyReports' => 'boolean',
			'twoFactor' => 'boolean',
			'loginNotifications' => 'boolean',
		]);

		$user = Auth::user();
		$user->settings()->update($validated);

		return redirect()->back()->with('success', 'Application settings updated successfully');
	}

	public function settingsDirectory()
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('directory.none')) {
			return redirect()->route('404');
		}
		$modules = $this->settingsService->handleDirectorySettings();
		return Inertia::render('Settings/DirectorySettingsPage', ['modules' => $modules]);
	}

	public function settingsProjectManagement()
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.none')) {
			return redirect()->route('404');
		}
		$modules = $this->settingsService->handleProjectManagementSettings();
		return Inertia::render('Settings/ProjectManagementSettingsPage', ['modules' => $modules]);
	}
	public function settingsDailyLog()
	{
		/** @var \App\Models\User $user */
		$user = Auth::user();
		if ($user->hasPermissionTo('projects.dailylog.none')) {
			return redirect()->route('404');
		}
		// $material = $this->settingsService->handleGetMaterialSettings();
		$equipment = $this->settingsService->handleGetEquipmentSettings();
		return Inertia::render('Settings/DailyLogSettingsPage', [
			'equipments' => $equipment,
		]);
	}

	public function uom()
	{
		try {
			$getAllUOM = $this->settingsService->handleGetUomSettings();
			return Inertia::render('Settings/UOM', ['units' => $getAllUOM]);
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function getAllUOM()
	{
		try {
			$getAllUOM = $this->settingsService->handleGetUomSettings();
			return response()->json([
				'status' => true,
				'uom' => $getAllUOM,
			]);
		} catch (\Exception $e) {
			return response()->json([
				'status' => false,
				'message' => $e->getMessage(),
			]);
		}
	}


	public function storeUOM(Request $request)
	{
		try {
			$this->settingsService->handleStoreUomSettings($request);
			return redirect()->back()->with('success', 'Unit added successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function updateUOM(Request $request)
	{
		try {
			$this->settingsService->handleUpdateUomSettings($request);
			return redirect()->back()->with('success', 'Unit updated successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function deleteUOM(Request $request)
	{
		try {
			$this->settingsService->handleDeleteUomSettings($request);
			return redirect()->back()->with('success', 'Unit deleted successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function costCodes()
	{
		return Inertia::render('Settings/CostCodes');
	}

	public function custom()
	{
		return Inertia::render('Settings/Custom');
	}

	public function defaults()
	{
		return Inertia::render('Settings/Defaults');
	}

	public function features()
	{
		return Inertia::render('Settings/Features');
	}

	public function financial()
	{
		return Inertia::render('Settings/Financial');
	}

	public function integrations()
	{
		return Inertia::render('Settings/Integrations');
	}

	public function languages()
	{
		return Inertia::render('Settings/Languages');
	}

	public function logs()
	{
		return Inertia::render('Settings/Logs');
	}
	public function profile($id)
	{
		$user = $this->userService->handleUser($id);
		$employee = $this->employeeService->handleEmployee($user->employee_id);

		return Inertia::render('Settings/ProfileSettingsPage', ['employeeData' => $employee]);
	}

	public function roles()
	{
		return Inertia::render('Settings/Roles');
	}

	public function templates()
	{
		return Inertia::render('Settings/Templates');
	}

	public function bidManager()
	{
		return Inertia::render('Settings/BidManager');
	}

	public function bills()
	{
		return Inertia::render('Settings/Bills');
	}

	public function changeOrders()
	{
		return Inertia::render('Settings/ChangeOrders');
	}

	public function costItems()
	{
		return Inertia::render('Settings/CostItems');
	}

	public function surveyTemplate(Request $request)
	{
		$param = $request->all() ? $request->all() : ['limit' => '0-10'];
		$surveyModuleRes = $this->settingsService->handleDailyLogSettings($param);
		return Inertia::render('Settings/SurveyTemplate/SurveyTemplatePage', $surveyModuleRes);
	}

	public function editSurveyTemplate($id)
	{
		$surveyModule = $this->settingsService->handleGetSurveyTemplate($id);
		return Inertia::render('Settings/SurveyTemplate/CreateEditSurveyTemplatePage', [
			'survey_module' => $surveyModule,
		]);
	}
	public function createSurveyTemplate()
	{
		return Inertia::render('Settings/SurveyTemplate/CreateEditSurveyTemplatePage');
	}

	public function deleteSurveyTemplate($id)
	{
		$this->settingsService->handleDeleteSurveyTemplate($id);
		return redirect()->back()->with('success', 'Survey template deleted successfully');
	}

	public function requestType(Request $request)
	{
		try {
			$param = $request->all() ? $request->all() : ['limit' => '0-10'];
			$requestTypes = $this->correspondenceService->handleGetRequestTypes($param);
			return Inertia::render('Settings/RequestType/RequestTypePage', $requestTypes);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function createRequestType()
	{
		return Inertia::render('Settings/RequestType/CreateEditRequestTypePage');
	}

	public function addRequestTypeFieldSets($id)
	{
		$requestType = $this->correspondenceService->handleGetRequestTypeFieldSets($id);
		return Inertia::render('Settings/RequestType/CreateEditRequestTypePage', ['requestType' => $requestType]);
	}

	public function procurements()
	{
		return Inertia::render('SupplyChain/Procurement/ProcurementDashboardPage');
	}

	public function createRFQ()
	{
		return Inertia::render('SupplyChain/Procurement/CreateRFQPage');
	}

	public function materialRequests()
	{
		return Inertia::render('SupplyChain/Procurement/MaterialRequestPage');
	}

	public function rfqList()
	{
		return Inertia::render('SupplyChain/Procurement/RFQListPage');
	}

	public function enterQuote()
	{
		return Inertia::render('SupplyChain/Procurement/EnterQuotesPage');
	}

	public function compareQuote()
	{
		return Inertia::render('SupplyChain/Procurement/CompareQuotesPage');
	}

	public function purchaseOrders()
	{
		return Inertia::render('SupplyChain/PurchaseOrders/PurchaseOrderDashboardPage');
	}

	public function createPurchaseOrders()
	{
		return Inertia::render('SupplyChain/PurchaseOrders/CreatePurchaseOrderPage');
	}

	public function purchaseOrderDetailOld()
	{
		return Inertia::render('SupplyChain/PurchaseOrders/PurchaseOrderDetailsOldPage');
	}

	public function purchaseOrderDetail()
	{
		return Inertia::render('SupplyChain/PurchaseOrders/PurchaseOrderDetailsPage');
	}

	public function updateEmployeeProfile(Request $request, $id)
	{
		try {

			$validated = $request->validate([
				'id' => 'required|integer',
				'emp_id' => 'nullable|string|max:12|unique:employees,emp_id,' . $id,
				'first_name' => 'nullable|string|max:255',
				'last_name' => 'nullable|string|max:255',
				'phone' => 'nullable|string|max:20',
				'employment_type' => 'nullable|string|max:255',
				'classification' => 'nullable|string|max:255',
				'job_title' => 'nullable|string|max:255',
				'emergency_contact_name' => 'nullable|string|max:255',
				'emergency_contact_relationship' => 'nullable|string|max:255',
				'emergency_contact_phone' => 'nullable|string|max:20',
				'company_id' => 'nullable',
				'company_name' => 'nullable|string|max:255',
				'company_email' => 'nullable|email|max:255',
				'company_phone' => 'nullable|string|max:20',
				'company_address' => 'nullable|string|max:500',
			]);

			$employee = $this->employeeService->handleEmployee($id);

			$validated['emp_id'] = $validated['emp_id'] ?? "N/A";
			$validated['phone'] = $validated['phone'] ?? "N/A";
			$this->employeeService->handleUpdateEmployee($employee, $validated);
			if (isset($validated['company_id']) && $employee->company) {
				$companyData = [
					'name' => $validated['company_name'],
					'email' => $validated['company_email'],
					'phone' => $validated['company_phone'],
					'address' => $validated['company_address'],
				];
				$employee->company->update($companyData);
			}
			return redirect()->back()->with('success', 'Profile updated successfully');
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	//material

	//equipment
	public function storeEquipment(Request $request)
	{
		try {
			$this->settingsService->handleStoreEquipmentSettings($request);
			return redirect()->back()->with('success', 'Equipment added successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
	public function updateEquipment(Request $request)
	{
		try {
			$this->settingsService->handleUpdateEquipmentSettings($request);
			return redirect()->back()->with('success', 'Equipment updated successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
	public function deleteEquipment(Request $request)
	{
		try {
			$this->settingsService->handleDeleteEquipmentSettings($request);
			return redirect()->back()->with('success', 'Equipment deleted successfully');
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}
}
