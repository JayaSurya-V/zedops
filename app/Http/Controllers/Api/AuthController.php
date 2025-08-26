<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use App\Models\CentralUser;
use App\Models\Domain;
use App\Models\Project;
use App\Models\Tenant;
use App\Models\User;
use App\Services\AuthService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class AuthController extends Controller
{

	protected $authService;

	public function __construct(AuthService $authService)
	{
		$this->authService = $authService;
	}

	public function login(Request $request)
	{
		try {
			$request->validate([
				'email' => 'required|email',
				'password' => 'required',
			]);

			$user = CentralUser::where('email', $request->email)->first();

			if (!$user || !Hash::check($request->password, $user->password)) {
				return response()->json(['message' => 'Invalid login details'], Response::HTTP_UNAUTHORIZED);
			}

			$tenant = Tenant::where('id', $user->tenant_id)->first();
			$domain = Domain::where('tenant_id', $user->tenant_id)->first();

			tenancy()->initialize($tenant);
			$tenantUser = User::where('email', $request->email)->first();
			$token = $tenantUser->createToken('API Token')->plainTextToken;
			// tenancy()->end();
			return response()->json(['token' => $token, 'user' => $tenantUser, 'domain' => $domain->domain]);

		} catch (\Exception $e) {
			return response()->json([
				'error' => $e->getMessage()
			], Response::HTTP_UNPROCESSABLE_ENTITY);
		}
	}

	public function logout(Request $request)
	{
		try {
			if ($request->user()) {
				$request->user()->currentAccessToken()->delete();
				return response()->json(['message' => 'Successfully logged out'], Response::HTTP_OK);
			}
			return response()->json(['message' => 'No authenticated user'], Response::HTTP_GONE);
		} catch (\Exception $e) {
			return response()->json([
				'error' => $e->getMessage()
			], Response::HTTP_UNPROCESSABLE_ENTITY);
		}
	}

	public function resetPassword(Request $request)
	{
		try {
			$res = $this->authService->handleResetUserPassword($request->all());
			return response()->json(['message' => $res]);
		} catch (\Exception $e) {
			return response()->json([
				'error' => $e->getMessage()
			], Response::HTTP_UNPROCESSABLE_ENTITY);
		}
	}
}
