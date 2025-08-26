<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Actions\Fortify\UpdateUserPassword;
use App\Actions\Fortify\UpdateUserProfileInformation;
use App\Models\CentralUser;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Fortify;
use Inertia\Inertia;

class FortifyServiceProvider extends ServiceProvider
{
	/**
	 * Register any application services.
	 */
	public function register(): void
	{
		//
	}

	/**
	 * Bootstrap any application services.
	 */
	public function boot(): void
	{
		Fortify::createUsersUsing(CreateNewUser::class);
		Fortify::updateUserProfileInformationUsing(UpdateUserProfileInformation::class);
		Fortify::updateUserPasswordsUsing(UpdateUserPassword::class);
		Fortify::resetUserPasswordsUsing(ResetUserPassword::class);

		// Configure the login view
		Fortify::loginView(function () {
			return Inertia::render('Auth/Login');
		});

		// Optional: Configure other authentication views
		Fortify::registerView(function () {
			return Inertia::render('Auth/Register');
		});

		Fortify::authenticateUsing(function (Request $request) {
			$user = CentralUser::where('email', $request->email)->first();

			if (!$user || !Hash::check($request->password, $user->password)) {
				throw ValidationException::withMessages([
					'failed' => __('auth.failed'),
					'email' => __('auth.email'),
					'password' => __('auth.password'),
				]);
			}

			return $user;
		});

		Fortify::requestPasswordResetLinkView(function () {
			return Inertia::render('Auth/ForgotPassword');
		});

		Fortify::resetPasswordView(function (Request $request) {
			return Inertia::render('Auth/ResetPassword', [
				'email' => $request->input('email'),
				'token' => $request->route('token'),
			]);
		});

		RateLimiter::for('login', function (Request $request) {
			$throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())) . '|' . $request->ip());

			return Limit::perMinute(5)->by($throttleKey);
		});

		RateLimiter::for('two-factor', function (Request $request) {
			return Limit::perMinute(5)->by($request->session()->get('login.id'));
		});
	}
}
