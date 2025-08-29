<?php

declare(strict_types=1);

use App\Http\Controllers\MaterialMasterController;
use App\Http\Controllers\MaterialRequestController;
use App\Http\Controllers\Procurements\QuotationController;
use App\Http\Controllers\Procurements\RfqController;

use App\Http\Controllers\MaterialController;
use App\Http\Controllers\Procurements\SendMailController;
use App\Http\Controllers\PurchaseRequestController;
use App\Http\Controllers\TenantAuthController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\RequestConfigurationController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\DirectoryController;
use App\Http\Controllers\IncidentController;
use App\Http\Controllers\InspectionController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\DynamicFormController;
use App\Http\Controllers\PeopleManagementController;
use App\Http\Controllers\S3Controller;
use App\Http\Controllers\ReportGenerateController;
use App\Http\Controllers\TransferRequestController;
use App\Http\Controllers\WorkLogController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\CurrencyController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\CorrespondenceController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

/*
|--------------------------------------------------------------------------
| Tenant Routes
|--------------------------------------------------------------------------
|
| Here you can register the tenant routes for your application.
| These routes are loaded by the TenantRouteServiceProvider.
|
| Feel free to customize them however you want. Good luck!
|
*/

Route::middleware([
	InitializeTenancyByDomain::class,
	PreventAccessFromCentralDomains::class,
])->group(function () {
	Route::get('/', function () {
		return redirect()->route('dashboard');
	});
	Route::get('/auth/token-login', [TenantAuthController::class, 'authenticateTenantUser'])->name('token-login');

	Route::post('/tenant-logout', [TenantAuthController::class, 'logoutTenantUser'])->name('tenant-logout');

	Route::get('/download-from-s3', [S3Controller::class, 'downloadFromS3'])->name('download-from-s3');
	Route::middleware(['auth', 'verified'])
		->prefix('permission')
		->group(function () {
			Route::get('/', [RoleController::class, 'index'])->name('permissionAuth');
			Route::get('/create-role', [RoleController::class, 'createRole'])->name('permissionCreateRole');
			Route::post('/store', [RoleController::class, 'store'])->name('permissionStore');
			Route::get('/view/{id}', [RoleController::class, 'show'])->name('permissionViewRole');
			Route::post('/update-role/{id}', [RoleController::class, 'updateRole'])->name('permissionUpdateRole');
			Route::delete('/delete/{id}', [RoleController::class, 'deleteRole'])->name('permissionDeleteRole');
		});

	Route::get('/404', function () {
		return Inertia::render('Error/404');
	})->name('404');

	Route::get('/survey-assigned-projects-list', [DynamicFormController::class, 'getAssignedProjects'])->name(
		'survey-assigned-projects-list',
	);

	/* ---------- PROJECT MANAGEMENT ROUTERS STARTS ---------- */
	Route::prefix('project-management')
		->middleware(['auth', 'verified'])
		->group(function () {
			Route::get('/analytics/{id}', [ProjectController::class, 'projectLevelAnalytics'])->name(
				'project-level-analytics',
			);
			Route::prefix('equipments')->group(function () {
				Route::get('/', [ProjectController::class, 'equipments'])->name('equipments');
				Route::post('/add', [ProjectController::class, 'addEquipments'])->name('add-equipments');
				Route::post('/add-delivered', [ProjectController::class, 'addDeliveredEquipments'])->name(
					'add-delivered-equipments',
				);
				Route::post('/add-notes', [ProjectController::class, 'addEquipmentsNotes'])->name('add-equipments-notes');
				Route::put('/update-delivered', [ProjectController::class, 'updateDeliveredEquipments'])->name(
					'update-delivered-equipments',
				);
				Route::delete('/delete-delivered/{id}', [ProjectController::class, 'deleteDeliveredEquipments'])->name(
					'delete-delivered-equipments',
				);
				Route::post('/add-used', [ProjectController::class, 'addUsedEquipments'])->name('add-equipments-used');
				Route::delete('/delete-used/{id}', [ProjectController::class, 'removeUsedEquipments'])->name(
					'delete-equipments-used',
				);
				Route::post('/update-used', [ProjectController::class, 'updateUsedEquipments'])->name(
					'update-equipments-used',
				);
				Route::put('/update-hours', [ProjectController::class, 'updateEquipmentsHours'])->name(
					'update-equipments-hours',
				);
			});
			Route::get('/issues-and-concerns', [ProjectController::class, 'getIssues'])->name('get-issue');
			Route::post('/issues-and-concerns/add', [ProjectController::class, 'addIssues'])->name('add-issue');
			Route::delete('/issues-and-concerns/{id}', [ProjectController::class, 'deleteIssue'])->name('delete-issue');
			Route::prefix('materials')->group(function () {
				// Route::get('/used', [ProjectController::class, 'getAllUsedMaterial'])->name('material-used');
				Route::get('/', [ProjectController::class, 'materials'])->name('materials');
				Route::get('/all', [MaterialController::class, 'getAllMaterials'])->name('all-materials');
				// Route::get('/delivered/{logId}', [ProjectController::class, 'getDeliveredMaterial'])->name(
				// 	'materials-delivered',
				// );

				Route::post('/add', [ProjectController::class, 'addMaterials'])->name('add-materials');
				Route::post('/add-delivered', [ProjectController::class, 'addDeliveredMaterials'])->name(
					'add-materials-delivered',
				);
				Route::put('/update-delivered', [ProjectController::class, 'updateDeliveredMaterials'])->name(
					'update-materials-delivered',
				);
				Route::delete('/delete-delivered/{id}', [ProjectController::class, 'deleteDeliveredMaterials'])->name(
					'delete-materials-delivered',
				);
				Route::post('/add-used', [ProjectController::class, 'addUsedMaterials'])->name('add-materials-used');
				Route::delete('/delete-used/{id}', [ProjectController::class, 'deleteUsedMaterial'])->name(
					'delete-materials-used',
				);
				Route::put('/update-used/{id}', [ProjectController::class, 'updateUsedMaterial'])->name(
					'update-materials-used',
				);
				Route::post('/add-notes', [ProjectController::class, 'addNotes'])->name('add-materials-notes');
			});
			Route::get('/surveys', [ProjectController::class, 'getSurvey'])->name('get-survey');
			Route::post('/add-survey', [ProjectController::class, 'addSurvey'])->name('add-survey');
			Route::post('/update-survey/{id}', [ProjectController::class, 'updateSurvey'])->name('update-survey');
			Route::get('/all-projects', [ProjectController::class, 'allProjects'])->name('all-projects');
			Route::post('assign-survey-template', [DynamicFormController::class, 'assignSurveyTemplate'])->name(
				'assign-survey-template',
			);

			Route::get('/manage-projects', function () {
				return Inertia::render('ProjectManagement/ManageProjectsPage');
			})->name('manage-projects');


			Route::get('/create-project', [ProjectController::class, 'createProject'])->name('create-project');

			/* ---------- INSPECTIONS ROUTERS ---------- */
			Route::prefix('inspections')->group(function () {
				Route::get('/', [InspectionController::class, 'index'])->name('inspections');
				Route::get('/create/{formId}', [InspectionController::class, 'create'])->name('create-inspection');
				Route::get('/{dailyLogId}', [InspectionController::class, 'getInspectionByDailyLogId'])->name(
					'get-inspection-daily-log',
				);
				Route::post('/store', [InspectionController::class, 'storeInspection'])->name('store-inspection');
				Route::get('/edit/{id}', [InspectionController::class, 'editInspection'])->name('edit-inspection');
				Route::post('/update/{id}', [InspectionController::class, 'updateInspection'])->name('update-inspection');
				Route::delete('/{id}', [InspectionController::class, 'deleteInspection'])->name('delete-inspection');
				Route::get('/project-template/{projectId}', [
					InspectionController::class,
					'projectInspectionTemplate',
				])->name('project-inspection-template');
			});

			/* ---------- MATERIAL ROUTERS ---------- */

			/* ---------- WORK LOG ROUTERS ---------- */

			Route::prefix('work-log')->group(function () {
				Route::get('/', [WorkLogController::class, 'index'])->name('work-log');
				Route::post('/store', [WorkLogController::class, 'store'])->name('store-work-log');
				Route::delete('/{id}', [WorkLogController::class, 'destroy'])->name('delete-work-log');
			});
			/* ---------- INSPECTIONS ROUTERS ---------- */
			Route::get('/incidents', [IncidentController::class, 'index'])->name('incidents');
			Route::get('/get-incidents/{dailyLogId}', [IncidentController::class, 'getIncidentByDailyLogId'])->name(
				'get-incident-daily-log',
			);

			Route::get('/incidents/edit-view/{id}', [IncidentController::class, 'editView'])->name('edit-view-incident');

			Route::get('/incidents/create', [IncidentController::class, 'create'])->name('create-incident');

			Route::post('/incidents/edit/{id}', [IncidentController::class, 'edit'])->name('edit-incident');

			Route::post('/incidents/store', [IncidentController::class, 'store'])->name('store-incident');

			Route::delete('/incidents/{id}', [IncidentController::class, 'deleteIncident'])->name('delete-incident');

			Route::prefix('{id}')->group(function () {
				Route::get('/', [ProjectController::class, 'getProjectById'])->name('project-details');
				Route::get('/edit-project', [ProjectController::class, 'editProject'])->name('edit-project');
				Route::post('/update', [ProjectController::class, 'updateProject'])->name('update-project');

				Route::get('/project-team', [ProjectController::class, 'userManagement'])->name('project-team');

				Route::prefix('daily-logs')->group(function () {
					Route::get('/', [ProjectController::class, 'dailyLog'])->name('daily-logs');

					Route::post('/add', [ProjectController::class, 'dailyLogStore'])->name('dailyLogStore');

					Route::prefix('/{logId}')->group(function () {
						Route::get('/attachments', [ProjectController::class, 'getDailyLogAttachments'])->name(
							'attachments',
						);
						Route::get('/daily-logs-details', [ProjectController::class, 'dailyLogDetails'])->name(
							'daily-log-details',
						);
						Route::get('/daily-logs-peoples', [ProjectController::class, 'dailyLogPeoples'])->name(
							'daily-log-peoples',
						);
						Route::post('/update', [ProjectController::class, 'dailyLogUpdate'])->name('dailyLogUpdate');
						Route::post('/update-condition', [ProjectController::class, 'dailyLogConditionUpdate'])->name(
							'dailyLogConditionUpdate',
						);
						Route::post('/attachments', [ProjectController::class, 'dailyLogAttachments'])->name(
							'dailyLogAttachments',
						);
						Route::put('/attachments', [ProjectController::class, 'dailyLogAttachmentsRename'])->name(
							'dailyLogAttachmentsRename',
						);

						Route::delete('/attachments', [ProjectController::class, 'dailyLogAttachmentsDelete'])->name(
							'dailyLogAttachmentsDelete',
						);
					});
				});

				Route::get('/documents', [ProjectController::class, 'documents'])->name('documents');

				Route::get('/analytics', [ProjectController::class, 'analytics'])->name('analytics');
			});
		});

	/* ---------- PEOPLE MANAGEMENT - DIRECTORY & ROLES - PERMISSION ROUTERS STARTS ---------- */
	Route::prefix('people-management')
		->middleware(['auth', 'verified'])
		->group(function () {
			/* ---------- USERS DIRECTORY ROUTERS ---------- */
			Route::get('/directory-list/users', [DirectoryController::class, 'viewUsers'])->name('directory-users-list');
			Route::get('/users-entries', [DirectoryController::class, 'usersEntries'])->name('users-entries');
			Route::get('/all-users', [DirectoryController::class, 'getAllUsers'])->name('all-users');
			/* ---------- EMPLOYEES DIRECTORY ROUTERS ---------- */
			Route::get('/directory-list/employees', [DirectoryController::class, 'viewEmployees'])->name(
				'directory-employees-list',
			);
			Route::get('/employees-entries', [DirectoryController::class, 'employeesEntries'])->name('employees-entries');

			/* ---------- CONTRACTORS DIRECTORY ROUTERS ---------- */
			Route::get('/directory-list/contractors', [DirectoryController::class, 'viewContractors'])->name(
				'directory-contractors-list',
			);
			Route::get('/entity-entries', [DirectoryController::class, 'entityEntries'])->name(
				'entity-entries',
			);

			Route::get('/directory-list/contractor/{companyId}/employees', [
				DirectoryController::class,
				'viewContractorEmployees',
			])->name('directory-contractor-employees');

			Route::get('/directory-list/entity/{companyId}/employees-list', [
				DirectoryController::class,
				'viewContractorEmployeeLists',
			])->name('directory-entity-employees-lists');


			/* ---------- VENDOR DIRECTORY ROUTERS ---------- */
			Route::get('/directory-list/vendors', [DirectoryController::class, 'viewVendors'])->name(
				'directory-vendors-list',
			);

			Route::get('/directory-list/vendor/{companyId}/employees', [
				DirectoryController::class,
				'viewVendorEmployees',
			])->name('directory-vendor-employees');

			/* ---------- CUSTOMERS DIRECTORY ROUTERS ---------- */
			Route::get('/directory-list/clients', [CustomerController::class, 'viewCustomers'])->name(
				'directory-customers-list',
			);
			Route::get('/customers-entries', [CustomerController::class, 'customersEntries'])->name(
				'customers-entries',
			);

			/* ---------- ROLES & PERMISSIONS ROUTERS ---------- */
			Route::get('/roles-permissions-list', [RoleController::class, 'index'])->name('roles-permissions-list');

			Route::get('/roles-permissions-list/create', [RoleController::class, 'createRole'])->name(
				'create-roles-permissions',
			);

			Route::get('/roles-permissions-list/edit/{id}', [RoleController::class, 'show'])->name(
				'roles-permissions-edit',
			);

			/* ---------- TIME CARDS ROUTERS ---------- */
			Route::prefix('time-cards')->group(function () {
				Route::get('/', [PeopleManagementController::class, 'index'])->name('time-cards');

				Route::post('/create', [PeopleManagementController::class, 'createTimeCard'])->name('create-time-card');

				Route::put('/edit/{timeCardId}', [PeopleManagementController::class, 'editTimeCard'])->name(
					'edit-time-card',
				);
			});
		});

	/* ---------- SETTINGS ROUTERS STARTS ---------- */
	Route::prefix('settings')
		->middleware(['auth', 'verified'])
		->group(function () {
			Route::get('/', [SettingsController::class, 'index'])->name('settings');

			// System Settings Routes
			Route::prefix('/uom')->group(function () {
				Route::get('/', [SettingsController::class, 'uom'])->name('settings.uom');
				Route::get('/all', [SettingsController::class, 'getAllUOM'])->name('settings.all-uom');
				Route::post('/store', [SettingsController::class, 'storeUOM'])->name('settings.store-uom');
				Route::put('/update', [SettingsController::class, 'updateUOM'])->name('settings.update-uom');
				Route::delete('/delete', [SettingsController::class, 'deleteUOM'])->name('settings.delete-uom');
			});
			Route::prefix('/material')->group(function () {
				Route::get('/', [MaterialController::class, 'material'])->name('settings.material');
				Route::post('/store', [MaterialController::class, 'storeMaterial'])->name('settings.store-material');
				Route::put('/update', [MaterialController::class, 'updateMaterial'])->name('settings.update-material');
				Route::delete('/delete', [MaterialController::class, 'deleteMaterial'])->name('settings.delete-material');
			});
			Route::prefix('/material-category')->group(function () {
				Route::get('/', [MaterialController::class, 'materialCategory'])->name('settings.material-category');
				Route::post('/store', [MaterialController::class, 'storeMaterialCategory'])->name('settings.store-material-category');
				// Route::put('/update', [MaterialController::class, 'updateMaterialCategory'])->name('settings.update-material-category');
				Route::delete('/delete/{id}', [MaterialController::class, 'deleteMaterialCategory'])->name('settings.delete-material-category');
			});
			Route::prefix('/equipment')->group(function () {
				Route::post('/store', [SettingsController::class, 'storeEquipment'])->name('settings.store-equipment');
				Route::put('/update', [SettingsController::class, 'updateEquipment'])->name('settings.update-equipment');
				Route::delete('/delete', [SettingsController::class, 'deleteEquipment'])->name('settings.delete-equipment');
			});
			Route::get('/cost-codes', [SettingsController::class, 'costCodes'])->name('settings.cost-codes');
			Route::get('/custom', [SettingsController::class, 'custom'])->name('settings.custom');
			Route::get('/defaults', [SettingsController::class, 'defaults'])->name('settings.defaults');
			Route::get('/features', [SettingsController::class, 'features'])->name('settings.features');
			Route::get('/financial', [SettingsController::class, 'financial'])->name('settings.financial');
			Route::get('/integrations', [SettingsController::class, 'integrations'])->name('settings.integrations');
			Route::get('/languages', [SettingsController::class, 'languages'])->name('settings.languages');
			Route::get('/logs', [SettingsController::class, 'logs'])->name('settings.logs');
			Route::get('/profile/{id}', [SettingsController::class, 'profile'])->name('settings.profile');
			Route::get('/roles', [SettingsController::class, 'roles'])->name('settings.roles');
			Route::get('/templates', [SettingsController::class, 'templates'])->name('settings.templates');

			// Module Settings Routes
			Route::get('/bid-manager', [SettingsController::class, 'bidManager'])->name('settings.bid-manager');
			Route::get('/bills', [SettingsController::class, 'bills'])->name('settings.bills');
			Route::get('/change-orders', [SettingsController::class, 'changeOrders'])->name('settings.change-orders');
			Route::get('/cost-items', [SettingsController::class, 'costItems'])->name('settings.cost-items');

			// Template Settings Routes
			Route::get('/survey-template', [SettingsController::class, 'surveyTemplate'])->name('settings.survey-template');
			Route::get('/survey-template/create', [SettingsController::class, 'createSurveyTemplate'])->name(
				'settings.create-survey-template',
			);
			Route::get('/survey-template/edit/{id}', [SettingsController::class, 'editSurveyTemplate'])->name(
				'settings.edit-survey-template',
			);
			Route::delete('/survey-template/{id}', [SettingsController::class, 'deleteSurveyTemplate'])->name(
				'settings.delete-survey-template',
			);
			Route::prefix('/inspection-template')->group(function () {
				Route::get('/', [InspectionController::class, 'inspectionTemplate'])->name('settings.inspection-template');
				Route::get('/create', [InspectionController::class, 'createInspectionTemplate'])->name(
					'settings.create-inspection-template',
				);
				Route::get('/edit/{id}', [InspectionController::class, 'editInspectionTemplate'])->name(
					'settings.edit-inspection-template',
				);
				Route::delete('/delete/{id}', [InspectionController::class, 'deleteInspectionTemplate'])->name(
					'settings.delete-inspection-template',
				);
				Route::put('/enable/{id}', [InspectionController::class, 'enableInspectionTemplate'])->name(
					'settings.enable-inspection-template',
				);
				Route::post('/store', [InspectionController::class, 'storeInspectionTemplate'])->name(
					'settings.store-inspection-template',
				);
				Route::put('/update/{id}', [InspectionController::class, 'updateInspectionTemplate'])->name(
					'settings.update-inspection-template',
				);
				Route::post('/assign-project', [InspectionController::class, 'assignProject'])->name(
					'settings.assign-project',
				);
			});

			// Request Type Routes
			Route::get('/request-type', [SettingsController::class, 'requestType'])->name('settings.request-type');
			Route::get('/request-type/all', [CorrespondenceController::class, 'allRequestType'])->name('settings.all-request-type');
			Route::post('/request-type/create-type', [CorrespondenceController::class, 'createRequestType'])->name('settings.create-request-type');
			Route::get('/request-type/add-field-sets/{id}', [SettingsController::class, 'addRequestTypeFieldSets'])->name(
				'settings.add-field-sets',
			);
			Route::delete('/request-type/{id}', [CorrespondenceController::class, 'deleteRequestType'])->name(
				'settings.delete-request-type',
			);
			Route::post('/request-type/store', [CorrespondenceController::class, 'storeCustomRequestType'])->name(
				'settings.store-request-type',
			);
			Route::put('/request-type/update', [CorrespondenceController::class, 'updateCustomRequestType'])->name(
				'settings.update-request-type',
			);
			Route::post('/request-type/assign-project', [CorrespondenceController::class, 'assignProject'])->name(
				'settings.request-type.assign-project',
			);
			Route::get('/procurements', [SettingsController::class, 'procurements'])->name('settings.procurements');
			Route::get('/procurement/create-rfq', [SettingsController::class, 'createRFQ'])->name('settings.procurements.create-rfq');
			Route::get('/procurement/material-requests', [SettingsController::class, 'materialRequests'])->name('settings.material-requests');
			Route::get('/procurement/rfq-list', [SettingsController::class, 'rfqList'])->name('settings.rfq-list');
			Route::get('/procurement/enter-quote', [SettingsController::class, 'enterQuote'])->name('settings.enter-quote');
			Route::get('/procurement/compare-quote', [SettingsController::class, 'compareQuote'])->name('settings.compare-quote');

			Route::get('/purchase-orders', [SettingsController::class, 'purchaseOrders'])->name('settings.purchase-orders');
			Route::get('/purchase-order/create', [SettingsController::class, 'createPurchaseOrders'])->name('settings.create-purchase-orders');
			Route::get('/purchase-order/old-detail', [SettingsController::class, 'purchaseOrderDetailOld'])->name('settings.purchase-order-detail-old');
			Route::get('/purchase-order/detail', [SettingsController::class, 'purchaseOrderDetail'])->name('settings.purchase-order-detail');

			// API Routes for Settings Updates
			Route::post('/company-profile', [SettingsController::class, 'updateCompanyProfile'])->name(
				'settings.company-profile',
			);
			Route::post('/user-profile', [SettingsController::class, 'updateUserProfile'])->name('settings.user-profile');
			Route::post('/application-settings', [SettingsController::class, 'updateApplicationSettings'])->name(
				'settings.application',
			);
			Route::get('/modules', function () {
				return Inertia::render('Settings/ModulesSettingsPage');
			})->name('modules');

			Route::get('/directory', [SettingsController::class, 'settingsDirectory'])->name('settings-directory');
			Route::get('/project-management', [SettingsController::class, 'settingsProjectManagement'])->name(
				'settings-project-management',
			);

			Route::get('/daily-logs', [SettingsController::class, 'settingsDailyLog'])->name('settings-daily-logs');

			Route::put('/employee/{id}', [SettingsController::class, 'updateEmployeeProfile'])->name(
				'updateEmployeeProfile',
			);

			Route::get('/request-config', function () {
				return Inertia::render('Settings/RequestConfigPage');
			})->name('request-config');
		});

	Route::prefix('dynamic-forms')
		->middleware(['auth', 'verified'])
		->group(function () {
			Route::get('/', function () {
				return Inertia::render('DynamicForms/CustomForms');
			})->name('custom-forms');
			Route::post('/create', [DynamicFormController::class, 'create'])->name('dynamic-forms.create');
			Route::put('/update', [DynamicFormController::class, 'update'])->name('dynamic-forms.update');
			Route::get('/{moduleName}', [DynamicFormController::class, 'getFormFields'])->name(
				'dynamic-forms.getFormFields',
			);
		});

	Route::prefix('daily-log-survey-form')
		->middleware(['auth', 'verified'])
		->group(function () {
			Route::get('/', function () {
				return Inertia::render('DynamicForms/DailyLogSurveyForm');
			})->name('daily-log-survey-form');
			Route::post('/create', [DynamicFormController::class, 'create'])->name('daily-log-survey-form.create');
			Route::get('/{moduleName}', [DynamicFormController::class, 'getFormFields'])->name(
				'daily-log-survey-form.getFormFields',
			);
		});

	Route::get('/api/projects', [ProjectController::class, 'getProjectsForGantt'])->name('api.projects');

	Route::get('/dynamic-forms', function () {
		return Inertia::render('DynamicForms/DynamicForms');
	})->name('dynamic-forms');
	Route::get('/gantt-chart', function () {
		return Inertia::render('GanttChart/GanttChart');
	})->name('gantt-chart');

	Route::middleware(['auth', 'verified'])->group(function () {
		Route::get('/home', [DashboardController::class, 'index'])->name('dashboard');
		Route::get('/project-management', function () {
			return Inertia::render('ProjectManagement/Index');
		})->name('project-management');
	});

	Route::middleware(['auth', 'verified'])
		->prefix('directory')
		->group(function () {
			Route::post('{type}/bulk-upload', [DirectoryController::class, 'bulkUploadEmployees'])->name(
				'directoryEmployeeBulkUpload',
			);
			Route::prefix('employee')->group(function () {
				Route::get('/', [DirectoryController::class, 'show'])->name('directoryEmployeeType');
				Route::get('/list/{companyId}', [DirectoryController::class, 'listEmployees'])->name(
					'directoryEmployeeListById',
				);
				Route::post('/store', [DirectoryController::class, 'store'])->name('directoryEmployeeStore');

				Route::get('/download-template/{type}', [DirectoryController::class, 'downloadTemplate'])->name(
					'directory.employee.download-template',
				);
				Route::delete('/{id}', [DirectoryController::class, 'forceDeleteEmployee'])->name(
					'directoryEmployeeArchive',
				);
			});
			Route::delete('/archive-entity/{id}', [DirectoryController::class, 'archiveEntity'])->name(
				'directoryArchiveEntity',
			);
			Route::delete('/force-delete-entity/{id}', [DirectoryController::class, 'forceDeleteEntity'])->name(
				'directoryForceDeleteEntity',
			);
			Route::delete('/archive-customer/{id}', [CustomerController::class, 'archiveCustomer'])->name(
				'directoryArchiveCustomer',
			);
			Route::prefix('user')->group(function () {
				Route::post('/convert/{employeeId}', [DirectoryController::class, 'convertUser'])->name(
					'directoryConvertUser',
				);
				Route::post('/update-role', [DirectoryController::class, 'updateRole'])->name('updateRole');
				Route::get('/{id}', [DirectoryController::class, 'profile'])->name('directoryEmployeeProfile');
				Route::delete('/{id}', [DirectoryController::class, 'removeUser'])->name('directoryRemoveUser');
			});
			Route::prefix('entity')->group(function () {
				Route::post('/add', [DirectoryController::class, 'storeEntity'])->name('directoryEntityStore');
			});

			Route::post('/update/{employee}', [DirectoryController::class, 'update'])->name('directoryEmployeeUpdate');
			Route::post('/update-contractor/{contractor}', [DirectoryController::class, 'updateContractor'])->name(
				'directoryContractorUpdate',
			);
			Route::post('/update-vendor/{vendor}', [DirectoryController::class, 'updateVendor'])->name(
				'directoryVendorUpdate',
			);
			Route::post('/update-customer/{customer}', [CustomerController::class, 'updateCustomer'])->name(
				'directoryCustomerUpdate',
			);

			Route::prefix('customer')->group(function () {
				Route::post('/add', [CustomerController::class, 'addCustomer'])->name('addCustomer');
				Route::delete('/{id}', [CustomerController::class, 'deleteCustomer'])->name('deleteCustomer');
			});
		});

	Route::middleware(['auth', 'verified'])
		->prefix('document')
		->group(function () {
			Route::get('/project/{folder?}', [FileController::class, 'getProjectFiles'])
				->where('folder', '(.*)')
				->name('getProjectFiles');
			Route::get('/trash', [FileController::class, 'trash'])->name('trash');
			Route::get('/shared-with-me', [FileController::class, 'sharedWithMe'])->name('sharedWithMe');
			Route::get('/shared-by-me', [FileController::class, 'sharedByMe'])->name('sharedByMe');
			Route::get('/recent', [FileController::class, 'recent'])->name('recent');
			Route::get('/{folder?}', [FileController::class, 'myFiles'])
				->where('folder', '(.*)')
				->name('myFiles');

			Route::post('/create-folder', [FileController::class, 'createFolder'])->name('document.create');
			Route::post('/create-project-folder', [FileController::class, 'createProjectFolder'])->name(
				'document.create-project-folder',
			);
			Route::post('/file', [FileController::class, 'store'])->name('document.store');
			Route::post('/file-project', [FileController::class, 'storeProjectFile'])->name('document.store-project');
			Route::post('/file-delete', [FileController::class, 'destroy'])->name('file.delete');
			Route::post('/project-file-delete', [FileController::class, 'projectDestroy'])->name('project-file.delete');
			Route::post('/download', [FileController::class, 'download'])->name('document.download');
			Route::post('/file-restore', [FileController::class, 'restore'])->name('document.restore');
			Route::post('/file-deleted-permanent', [FileController::class, 'deleteForever'])->name(
				'document.deleteForever',
			);
			Route::post('/file-share', [FileController::class, 'share'])->name('file.share');
			Route::post('/add-to-favourites', [FileController::class, 'addToFavourites'])->name('addToFavourites');
		});

	Route::middleware(['auth', 'verified'])
		->prefix('projects')
		->group(function () {
			Route::get('/', [ProjectController::class, 'index'])->name('projects');
			Route::get('/all', [ProjectController::class, 'getAllProject'])->name('allProjects');

			Route::post('/store', [ProjectController::class, 'store'])->name('projects-store');
			Route::delete('/delete/{id}', [ProjectController::class, 'delete'])->name('project.delete');
			Route::post('/assign-user', [ProjectController::class, 'assignUser'])->name('assignUser');
			Route::post('/remove-user', [ProjectController::class, 'removeUser'])->name('removeUser');

			Route::prefix('{id}')->group(function () {
				Route::get('/', [ProjectController::class, 'getProjectById'])->name('getProjectById');
				Route::get('/document-management', [ProjectController::class, 'getProjectDocument'])->name(
					'getProjectDocument',
				);
				Route::prefix('daily-log')->group(function () {
					Route::get('/', [ProjectController::class, 'dailyLog'])->name('dailyLog');
				});
				Route::get('/user-management', [ProjectController::class, 'userManagement'])->name('userManagement');
			});
		});

	Route::middleware(['auth', 'verified'])
		->prefix('analytics')
		->group(function () {
			Route::get('/directory-analytics', [AnalyticsController::class, 'directoryAnalytics'])->name(
				'directoryAnalytics',
			);
			Route::get('/activity-analytics', [AnalyticsController::class, 'activityAnalytics'])->name(
				'activity-analytics',
			);
		});

	Route::get('/all-customers', [CustomerController::class, 'index'])->name('all.customers');

	Route::get('/all-employees', [EmployeeController::class, 'allEmployees'])->name('all-employees');

	Route::middleware(['auth', 'verified'])
		->prefix('currency')
		->group(function () {
			Route::get('/all', [CurrencyController::class, 'allCurrency'])->name('all-currency');
			Route::post('/assign', [CurrencyController::class, 'assignCurrency'])->name('add-currency');
		});
	Route::get('/settings/modules', function () {
		return Inertia::render('Settings/Modules');
	})->name('settings.modules');

	Route::get('/inventory', function () {
		return Inertia::render('SupplyChain/Inventory/InventoryDashboardPage');
	})->name('inventory');

	Route::get('/material-tracking', function () {
		return Inertia::render('SupplyChain/Inventory/MaterialTrackingDashboardPage');
	})->name('material-tracking');

	Route::prefix('material-master')->middleware(['auth', 'verified'])->group(function () {

		Route::get('/create', function () {
			return Inertia::render('MaterialMaster/CreateEditMaterialMasterPage');
		})->name('material-master.create');

		Route::get('/edit/{id}', function () {
			return Inertia::render('MaterialMaster/CreateEditMaterialMasterPage');
		})->name('material-master.edit');
		Route::get('/', [MaterialMasterController::class, 'getAllMaterials'])->name('material-master');
		Route::get('/list', [MaterialMasterController::class, 'allMaterialLists'])->name('material-master.list');
		Route::post('/store', [MaterialMasterController::class, 'storeMaterialMaster'])->name('material-master.store');
		Route::get('/view/{id}', [MaterialMasterController::class, 'viewMaterialMasterById'])->name('material-master.view');

		Route::delete('/destroy/{id}', [MaterialMasterController::class, 'destroyMaterialMasterById'])->name('material-master.destroy');

		Route::get('/material-items', [MaterialMasterController::class, 'getAllMaterialItems'])->name('material-items');
		Route::get('/categories', [MaterialMasterController::class, 'getAllMaterialCategories'])->name('material-categories');

		Route::get('/category-list', [MaterialMasterController::class, 'getAllMaterialCategoryList'])->name('material-category-list');
		Route::get('/material-list', [MaterialMasterController::class, 'getAllMaterialList'])->name('material-list');

		Route::prefix('categories')->controller(MaterialMasterController::class)->group(function () {
			Route::get('/{type?}', 'index')->name('material-master.categories');
			Route::post('/create/{type?}', 'create')->name('material-master.categories.create');
			Route::get('/view/{id}', 'view')->name('material-master.categories.view');
			Route::put('/update/{id}/{type?}', 'update')->name('material-master.categories.update');
			Route::delete('/destroy/{id}', 'destroy')->name('material-master.categories.destroy');
		});
		Route::prefix('brand')->controller(MaterialMasterController::class)->group(function () {
			Route::get('/', 'getAllMaterialBrand')->name('brands');
			Route::post('/store', 'storeMaterialBrand')->name('brand.store');
			Route::delete('/destroy/{id}', 'destroyMaterialBrand')->name('brand.destroy');
		});
		Route::put('/update/{id}', [MaterialMasterController::class, 'updateMaterialMasterById'])->name('material-master.update');
	});

	Route::prefix('workflow')->group(function () {
		Route::get('/', function () {
			return Inertia::render('SupplyChain/Workflow/WorkflowDashboardPage');
		})->name('workflow');

		Route::get('/template', function () {
			return Inertia::render('SupplyChain/Workflow/Template/WorkflowTemplatePage');
		})->name('template-workflow');

		Route::get('/template/create', function () {
			return Inertia::render('SupplyChain/Workflow/Template/CreateEditWorkflowTemplatePage');
		})->name('template-workflow-create');

		Route::get('/template/edit', function () {
			return Inertia::render('SupplyChain/Workflow/Template/CreateEditWorkflowTemplatePage');
		})->name('template-workflow-edit');

		Route::get('/template/details', function () {
			return Inertia::render('SupplyChain/Workflow/Template/WorkflowTemplateDetailsPage');
		})->name('template-workflow-details');

		Route::get('/configure', function () {
			return Inertia::render('SupplyChain/Workflow/ConfigureWorkflowPage');
		})->name('configure-workflow');

		Route::get('/details', function () {
			return Inertia::render('SupplyChain/Workflow/WorkflowDetailsPage');
		})->name('workflow-details');
	});

	Route::prefix('material-request')->group(function () {
		Route::get('/', [MaterialRequestController::class, 'getMaterialRequestList'])->name('mr-list');
		Route::get('/list', [MaterialRequestController::class, 'list'])->name('mr-list');
		Route::get('/create', function () {
			return Inertia::render('SupplyChain/MaterialRequest/CreateEditMRPage');
		})->name('mr-create');

		Route::get('/edit/{id}', function () {
			return Inertia::render('SupplyChain/MaterialRequest/CreateEditMRPage');
		})->name('mr-edit');

		Route::get('/details/{id}', function () {
			return Inertia::render('SupplyChain/MaterialRequest/MRDetailsPage');
		})->name('mr-details');

		Route::get('/check-stock-availability', function () {
			return Inertia::render('SupplyChain/MaterialRequest/CheckStockAvailabilityPage');
		})->name('stock-availability');
	});

	Route::prefix('transfer-request')->group(function () {
		Route::get('/', [TransferRequestController::class, 'getTransferRequestList'])->name('tr-list');
		Route::get('/list', [TransferRequestController::class, 'list'])->name('tr-list');

		Route::get('/create', function () {
			return Inertia::render('SupplyChain/TransferRequest/CreateEditTRPage');
		})->name('tr-create');

		Route::get('/edit/{id}', function () {
			return Inertia::render('SupplyChain/TransferRequest/CreateEditTRPage');
		})->name('tr-edit');

		Route::get('/details/{id}', function () {
			return Inertia::render('SupplyChain/TransferRequest/TRDetailsPage');
		})->name('tr-details');
	});

	Route::prefix('purchase-request')->group(function () {
		Route::get('/', [PurchaseRequestController::class, 'getPurchaseRequestList'])->name('pr-list');
		Route::get('/list', [PurchaseRequestController::class, 'list'])->name('pr-filter-list');

		Route::get('/create', function () {
			return Inertia::render('SupplyChain/PurchaseRequest/CreateEditPRPage');
		})->name('pr-create');

		Route::get('/edit/{id}', function () {
			return Inertia::render('SupplyChain/PurchaseRequest/CreateEditPRPage');
		})->name('pr-edit');

		Route::get('/details/{id}', function () {
			return Inertia::render('SupplyChain/PurchaseRequest/PRDetailsPage');
		})->name('pr-details');
	});

	Route::middleware(['auth', 'verified'])
		->prefix('reports')
		->group(function () {
			Route::get('/project', [ReportGenerateController::class, 'generate'])->name('reports.generate');
			Route::get('/inspection/{id}', [ReportGenerateController::class, 'generateInspectionReport'])->name('reports.generate-inspection');
			Route::get('/incident/{id}', [ReportGenerateController::class, 'generateIncidentReport'])->name('reports.generate-incident');
		});
	Route::middleware(['auth', 'verified'])
		->prefix('notifications')
		->group(function () {
			Route::get('/', [NotificationController::class, 'index'])->name('notifications');
			Route::get('/all', [NotificationController::class, 'allNotification'])->name('notifications.all');
			Route::get('/tray', [NotificationController::class, 'trayNotification'])->name('notifications.tray');
			Route::get('/push', action: [NotificationController::class, 'broadcast'])->name('notifications.broadcast');
			Route::post('/mark-as-read-unread/{id}', [NotificationController::class, 'markAsReadUnread'])->name(
				'notifications.mark-as-read-unread',
			);
		});
	Route::middleware(['auth', 'verified'])
		->prefix('supply-chain')
		->group(function () {
			Route::prefix('requests')->group(function () {
				Route::get('/', [CorrespondenceController::class, 'requests'])->name('requests');
				Route::get('/all', [CorrespondenceController::class, 'allRequests'])->name('requests.all');
				Route::get('/all/{projectId}', [CorrespondenceController::class, 'allRequestsByProject'])->name(
					'requests.all.project',
				);
				Route::get('/create/{id}', [CorrespondenceController::class, 'createRequest'])->name('requests.create');
				Route::get('/view/{id}', [CorrespondenceController::class, 'viewRequest'])->name('requests.view');
				Route::get('/edit/{id}', [CorrespondenceController::class, 'editRequest'])->name('requests.edit');
				Route::get('/draft/{id}', [CorrespondenceController::class, 'draftRequest'])->name('requests.draft');
				Route::get('/template/{projectId}', [CorrespondenceController::class, 'projectRequestTemplate'])->name(
					'request.request-template',
				);
				Route::post('/store', [CorrespondenceController::class, 'storeRequest'])->name('requests.store');

				Route::post('/comment', [CorrespondenceController::class, 'storeComment'])->name('requests.comment');
				Route::get('/comments/{requestId}', [CorrespondenceController::class, 'getComments'])->name(
					'requests.comments',
				);
				Route::post('/comment/{id}', [CorrespondenceController::class, 'updateComment'])->name(
					'requests.comment.update',
				);
				Route::delete('/comment/{id}', [CorrespondenceController::class, 'deleteComment'])->name(
					'requests.comment.delete',
				);
				Route::post('/status/{id}', [CorrespondenceController::class, 'updateStatus'])->name(
					'requests.status.update',
				);
				Route::post('/update/{id}', [CorrespondenceController::class, 'updateRequest'])->name('requests.update');
			});
			Route::prefix('procurements')->group(function () {
				Route::get('/', function () {
					return Inertia::render('SupplyChain/Procurements/ProcurementDashboardPage');
				})->name('procurement-dashboard');

				Route::get('/purchase-request/{id}', function () {
					return Inertia::render('SupplyChain/PurchaseRequest/PurchaseRequestDetailsPage');
				})->name('procurement-pr-details');

				Route::get('/create-rfq', function () {
					return Inertia::render('SupplyChain/Procurements/CreateEditRFQPage');
				})->name('create-rfq');

				Route::get('/edit-rfq', function () {
					return Inertia::render('SupplyChain/Procurements/CreateEditRFQPage');
				})->name('edit-rfq');

				Route::get('/rfq-details', function () {
					return Inertia::render('SupplyChain/Procurements/RFQDetailsPage');
				})->name('rfq-details');

				Route::get('/enter-quote', [SettingsController::class, 'enterQuote'])->name('enter-quote');
				Route::get('/compare-quote', [SettingsController::class, 'compareQuote'])->name('compare-quote');
			});
		});

	// Material Request web
	Route::prefix('material-requests')->group(function () {
		Route::get('/', [MaterialRequestController::class, 'getAllMaterialRequests'])->name('material-requests.list');
		Route::post('/store', [MaterialRequestController::class, 'addMaterialRequest'])->name('material-requests.store');
		Route::get('/{id}', [MaterialRequestController::class, 'getMaterialRequestById'])->name('material-requests.show');
		Route::put('/{id}', [MaterialRequestController::class, 'editMaterialRequest'])->name('material-requests.update');
		Route::delete('/{id}', [MaterialRequestController::class, 'deleteMaterialRequest'])->name('material-requests.delete');
	});
	Route::middleware(['auth', 'verified'])->prefix('purchase-requests')->group(function () {
		Route::get('/', [PurchaseRequestController::class, 'getAllPurchaseRequests'])->name('purchase-requests.list');
		Route::post('/store', [PurchaseRequestController::class, 'addPurchaseRequest'])->name('purchase-requests.store');
		Route::get('/{id}', [PurchaseRequestController::class, 'getPurchaseRequestById'])->name('purchase-requests.show');
		Route::put('/{id}', [PurchaseRequestController::class, 'editPurchaseRequest'])->name('purchase-requests.update');
		Route::delete('/{id}', [PurchaseRequestController::class, 'deletePurchaseRequest'])->name('purchase-requests.delete');
	});

	//transfer requests
	Route::middleware(['auth', 'verified'])->prefix('transfer-requests')->controller(TransferRequestController::class)->group(function () {
		Route::get('/', 'index')->name('transfer-requests.list');
		Route::post('/store', 'store')->name('transfer-requests.store');
		Route::get('/{id}', 'show')->name('transfer-requests.show');
		Route::put('/{id}', 'update')->name('transfer-requests.update');
		Route::delete('/{id}', 'destroy')->name('transfer-requests.delete');
	});

	Route::middleware(['auth', 'verified'])->group(function () {
		Route::get('rfqs', [RfqController::class, 'index'])->name('rfqs.list');
		Route::post('rfqs', [RfqController::class, 'store'])->name('rfqs.add');
		Route::get('rfqs/{rfq}', [RfqController::class, 'show'])->name('rfqs.show');
		Route::put('rfqs/{rfq}', [RfqController::class, 'update'])->name('rfqs.update');
		Route::delete('rfqs/{rfq}', [RfqController::class, 'destroy'])->name('rfqs.delete');
		Route::post('/rfqs/send-mail', [SendMailController::class, 'sendMailToVendors'])->name('rfqs.send-mail');
		Route::get('/rfq-vendors/{rfqId?}', [QuotationController::class, 'rfqVendors'])->name('rfqs.rfq-vendors.id');


		Route::prefix('/quotations')->group(function () {
			Route::get('/', [QuotationController::class, 'show'])->name('quotations.show');
			Route::get('/compare/{rfqId}', [QuotationController::class, 'compare'])->name('quotations.compare');

			Route::post('/finalize', [QuotationController::class, 'finalize']);
			Route::put('/update', [QuotationController::class, 'update'])->name('quotations.update');
			Route::delete('/{id}', [QuotationController::class, 'destroy'])->name('quotations.destroy');
		});
	});

	Route::middleware(['auth', 'verified'])->group(function () {
		Route::get('users', [UserController::class, 'index'])->name('users.entries');
	});

	Route::middleware(['auth:sanctum'])->prefix('vendors')->group(function () {
		Route::get('/', [DirectoryController::class, 'getVendorsList'])->name('vendors.entries');
	});

	Route::prefix('schedule')->group(function () {
		Route::get('/', function () {
			return Inertia::render('Schedule/ScheduleDashboardPage');
		})->name('schedule');
	});

	Route::middleware(['auth:sanctum'])->prefix('request-configurations')->group(function () {
		Route::post('/store', [RequestConfigurationController::class, 'store'])->name('request-configuration.store');
		Route::put('/{id}', [RequestConfigurationController::class, 'update'])->name('request-configuration.update');
		Route::get('/{request_type}', [RequestConfigurationController::class, 'show'])->name('request-configuration.show');
		Route::delete('/{id}', [RequestConfigurationController::class, 'destroy'])->name('request-configuration.destroy');
	});
});
