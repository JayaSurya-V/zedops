<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\UserService;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Log;

class UserController extends Controller
{
	protected $userService;

	public function __construct(UserService $userService)
	{
		$this->userService = $userService;
	}
	public function index(Request $request)
	{
		try {
			$users = $this->userService->handleListUsers($request->all());
			return response()->json([
				'data' => $users,
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json([
				'error' => $e->getMessage()
			], Response::HTTP_UNPROCESSABLE_ENTITY);
		}
	}
}
