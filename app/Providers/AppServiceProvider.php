<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\URL;
use Laravel\Fortify\Contracts\LoginResponse;
use App\Http\Response\CustomLoginResponse;

class AppServiceProvider extends ServiceProvider
{
	/**
	 * Register any application services.
	 */
	public function register(): void
	{
		$this->app->singleton(LoginResponse::class, CustomLoginResponse::class);
	}

	/**
	 * Bootstrap any application services.
	 */
	public function boot(): void
	{
		if (env('APP_ENV') !== 'local') {
			URL::forceScheme('https');
		}
		Vite::prefetch(concurrency: 3);
	}
}
