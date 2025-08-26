<?php

use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController;

foreach (config('tenancy.central_domains') as $domain) {
	Route::domain($domain)->group(function () {
		Route::get('/', function () {
			return "central Domain";
		});
		Route::get('/login', [AuthenticatedSessionController::class, 'create'])
			->name('login');

		Route::get('/logout-cleanup', function () {
			request()->session()->invalidate();
			request()->session()->regenerateToken();
			return redirect('/login');
		});
	});
}
