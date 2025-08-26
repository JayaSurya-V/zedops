<?php

namespace App\Http\Controllers;


use Illuminate\Support\Facades\Crypt;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use Illuminate\Support\Facades\Session;

class TenantAuthController extends Controller
{
	public function authenticateTenantUser(Request $request)
	{
		try {
			Log::info("init auth token");
			$data = json_decode(Crypt::decryptString($request->token), true);

			if (now()->timestamp > $data['expires_at']) {
				Log::info("token expired");
				abort(403, 'Token expired');
			}
			Log::info("token valid");
			$user = User::where('email', $data['email'])->first();
			if (! $user) {
				Log::info("user not found");
				abort(404, 'User not found in tenant DB');
			}

			Auth::login($user);
			return redirect('/home');
		} catch (\Exception $e) {
			Log::error("invalid token");
			abort(403, 'Invalid token');
		}
	}

	public function logoutTenantUser(Request $request)
	{
		Auth::logout();
		request()->session()->invalidate();
		request()->session()->regenerateToken();
		Session::flush();
		return response()->json([
			'redirect' => env('TENANT_HOST', 'http://localhost:8000') . "/logout-cleanup?session_id=" . session()->getId(),
		]);
	}
}
