<?php

namespace App\Http\Response;

use App\Models\Domain;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class CustomLoginResponse implements LoginResponseContract
{
	public function toResponse($request)
	{
		try {

			Log::info('LoginResponse: Starting tenancy initialization');
			$user = $request->user(); // CentralUser
			Log::info($user);
			$tenant = $user->tenants()->first();
			if (!$tenant) {
				Auth::logout();
				throw new Exception('Tenant not found');
			}
			$domain = Domain::where('tenant_id', $tenant->id)->first();
			// Create short-lived token
			$token = Crypt::encryptString(json_encode([
				'email' => $user->email,
				'expires_at' => now()->addMinutes(5)->timestamp,
			]));
			Log::info("http://{$domain->domain}:8000/auth/token-login?token={$token}");
			request()->session()->invalidate();
			request()->session()->regenerateToken();
			Session::flush();
			Log::info('LoginResponse: Redirecting to tenant login');
			return response()->json([
				'redirect' => "http://{$domain->domain}:8000/auth/token-login?token={$token}"
			]);
		} catch (Exception $e) {
			Log::error('LoginResponse: Failed to initialize tenancy', [
				'tenant_id' => $tenant->id,
				'error' => $e->getMessage(),
			]);
			Auth::logout();
			return redirect()->route('login')->withErrors(['email' => 'Failed to initialize tenant.']);
		}
	}
}
