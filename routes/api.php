<?php


use App\Http\Controllers\Api\AuthController as ApiAuthController;
use Illuminate\Support\Facades\Route;


foreach (config('tenancy.central_domains') as $domain) {
	Route::domain($domain)->group(function () {
		Route::post('/login', [ApiAuthController::class, 'login']);
		Route::get('/health-check', function () {
			return response()->json(['message' => 'Central API route is working!']);
		});
	});
}
