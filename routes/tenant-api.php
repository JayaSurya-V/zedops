<?php

use App\Http\Controllers\Api\VendorController as ApiVendorController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Directory\UserController;
use App\Http\Controllers\Api\DailyLogController;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;
use App\Http\Controllers\Api\MaterialRequestController as ApiMaterialRequestController;
use App\Http\Controllers\Api\TimeCardController as ApiTimeCardController;
use App\Http\Controllers\Api\ProjectController as ApiProjectController;
use App\Http\Controllers\Api\MaterialMasterController as ApiMaterialMasterController;
use App\Http\Controllers\Api\PurchaseRequestController as ApiPurchaseRequestController;
use App\Http\Controllers\Api\RequestConfigurationController as ApiRequestConfigurationController;
use App\Http\Controllers\Api\TransferRequestController as ApiTransferRequestController;
use App\Http\Controllers\Api\Procurements\RfqController;
use App\Http\Controllers\Api\WorkLogController as ApiWorklogController;
use App\Http\Controllers\Api\InspectionController as ApiInspectionController;
use App\Http\Controllers\Api\QuotationController;
use App\Http\Controllers\Procurements\SendMailController;
use App\Http\Controllers\Api\IncidentController as ApiIncidentController;

Route::middleware([InitializeTenancyByDomain::class, PreventAccessFromCentralDomains::class])->group(function () {
	Route::middleware(['auth:sanctum'])->group(function () {
		Route::get('/health-check', function () {
			return response()->json(['message' => 'Tenant API route is working!']);
		});
		Route::post('/logout', [AuthController::class, 'logout']);
		Route::post('/password/reset', [AuthController::class, 'resetPassword']);
	});

	Route::middleware(['auth:sanctum'])
		->prefix('time-cards')
		->group(function () {
			Route::get('/', [ApiTimeCardController::class, 'index']);
			Route::get('/today-time-card', [ApiTimeCardController::class, 'getTimeCardById']);

			Route::post('/create', [ApiTimeCardController::class, 'createTimeCard']);

			Route::put('/edit/{timeCardId}', [ApiTimeCardController::class, 'editTimeCard']);
		});

	Route::middleware(['auth:sanctum'])
		->prefix('projects')
		->group(function () {
			Route::get('/all', [ApiProjectController::class, 'getAllProject']);
			Route::post('/store', [ApiProjectController::class, 'store']);
		});
	// Daily log
	Route::middleware(['auth:sanctum'])
		->prefix('daily-log')
		->group(function () {
			Route::prefix('{id}')->group(function () {
				Route::get('/', [DailyLogController::class, 'dailyLog']);
				Route::post('/add', [DailyLogController::class, 'dailyLogStore']);
				Route::get('/general-details/{logId}', [DailyLogController::class, 'dailyLogGeneralDetails']);
				Route::post('/update-condition/{logId}', [DailyLogController::class, 'dailyLogConditionUpdate']);
				Route::get('/inspection/{dailyLogId}', [ApiInspectionController::class, 'getInspectionByDailyLogId']);
				Route::get('/get-incidents/{dailyLogId}', [ApiIncidentController::class, 'getIncidentByDailyLogId']);
			});
		});

	//inspection
	Route::middleware(['auth:sanctum'])->prefix('inspections')->group(function () {
		Route::get('/', [ApiInspectionController::class, 'index']);
		Route::get('/create/{formId}', [ApiInspectionController::class, 'create']);
		Route::post('/store', [ApiInspectionController::class, 'storeInspection']);
		Route::get('/edit/{id}', [ApiInspectionController::class, 'editInspection']);
		Route::post('/update/{id}', [ApiInspectionController::class, 'updateInspection']);
		Route::delete('/{id}', [ApiInspectionController::class, 'deleteInspection']);
	});

	//incident
	Route::middleware(['auth:sanctum'])->prefix('incidents')->group(function () {
		Route::get('/', [ApiIncidentController::class, 'index']);
		Route::get('/create', [ApiIncidentController::class, 'create']);
		Route::get('/edit-view/{id}', [ApiIncidentController::class, 'editView']);
		Route::post('/edit/{id}', [ApiIncidentController::class, 'edit']);
		Route::post('/store', [ApiIncidentController::class, 'store']);
		Route::delete('/{id}', [ApiIncidentController::class, 'deleteIncident']);

	});
	//Work Log

	Route::middleware(['auth:sanctum'])
		->prefix('work-log')
		->group(function () {
			Route::get('/', [ApiWorklogController::class, 'index']);
			Route::post('/add', [ApiWorklogController::class, 'store']);
			Route::delete('/{id}', [ApiWorklogController::class, 'destroy']);
		});

	Route::middleware(['auth:sanctum'])
		->prefix('material-master')
		->group(function () {
			Route::post('/store', [ApiMaterialMasterController::class, 'storeMaterialMaster']);
			Route::get('/view/{id}', [ApiMaterialMasterController::class, 'viewMaterialMasterById']);
			Route::prefix('categories')
				->controller(ApiMaterialMasterController::class)
				->group(function () {
					Route::get('/{type?}', 'index');
					Route::post('/create/{type?}', 'create');
					Route::get('/view/{id}', 'view');
					Route::put('/update/{id}/{type?}', 'update');
					Route::delete('/destroy/{id}', 'destroy');
				});
		});

	// Material Request api
	Route::middleware(['auth:sanctum'])
		->prefix('material-requests')
		->group(function () {
			Route::get('/', [ApiMaterialRequestController::class, 'getAllMaterialRequests']);
			Route::post('/store', [ApiMaterialRequestController::class, 'addMaterialRequest']);
			Route::get('/{id}', [ApiMaterialRequestController::class, 'getMaterialRequestById']);
			Route::put('/{id}', [ApiMaterialRequestController::class, 'editMaterialRequest']);
			Route::delete('/{id}', [ApiMaterialRequestController::class, 'deleteMaterialRequest']);
		});

	// Purchase Request api
	Route::middleware(['auth:sanctum'])
		->prefix('purchase-requests')
		->group(function () {
			Route::get('/', [ApiPurchaseRequestController::class, 'getAllPurchaseRequests']);
			Route::post('/store', [ApiPurchaseRequestController::class, 'addPurchaseRequest']);
			Route::get('/{id}', [ApiPurchaseRequestController::class, 'getPurchaseRequestById']);
			Route::put('/{id}', [ApiPurchaseRequestController::class, 'editPurchaseRequest']);
			Route::delete('/{id}', [ApiPurchaseRequestController::class, 'deletePurchaseRequest']);
		});

	// Transfer Request api
	Route::middleware(['auth:sanctum'])
		->prefix('transfer-requests')
		->controller(ApiTransferRequestController::class)
		->group(function () {
			Route::get('/', 'index');
			Route::post('/store', 'store');
			Route::get('/{id}', 'show');
			Route::put('/{id}', 'update');
			Route::delete('/{id}', 'destroy');
		});

	// RFQ api
	Route::middleware(['auth:sanctum'])->group(function () {
		Route::post('/rfqs/send-mail', [SendMailController::class, 'sendMailToVendors']);
		// Route::apiResource('rfqs', RfqController::class);
		Route::get('rfq-vendors/{rfqId?}', [QuotationController::class, 'rfqVendors']);

		Route::prefix('quotations')->group(function () {
			Route::get('/', [QuotationController::class, 'show']);
			Route::get('/compare/{rfqId}', [QuotationController::class, 'compare']);

			Route::post('/finalize', [QuotationController::class, 'finalize']);
			Route::put('/update', [QuotationController::class, 'update']);
			Route::delete('/{id}', [QuotationController::class, 'destroy']);
		});
	});

	Route::middleware(['auth:sanctum'])->prefix('users')->group(function () {
		Route::get('/', [UserController::class, 'index']);
	});
	Route::middleware(['auth:sanctum'])->prefix('vendors')->group(function () {
		Route::get('/', [ApiVendorController::class, 'index']);
	});

	Route::middleware(['auth:sanctum'])->prefix('request-configurations')->group(function () {
		Route::post('/store', [ApiRequestConfigurationController::class, 'store']);
		Route::put('/{id}', [ApiRequestConfigurationController::class, 'update']);
		Route::get('/{request_type}', [ApiRequestConfigurationController::class, 'show']);
		Route::delete('/{id}', [ApiRequestConfigurationController::class, 'destroy']);
	});
});
