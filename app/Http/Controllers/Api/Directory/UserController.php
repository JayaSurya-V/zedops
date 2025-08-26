<?php

namespace App\Http\Controllers\Api\Directory;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Services\UserService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class UserController extends Controller
{
	protected $userService;

	public function __construct(UserService $userService)
	{
		$this->userService = $userService;
	}
	/**
	 * Display a listing of the resource.
	 */
	public function index(Request $request)
	{
		try {
			$users = $this->userService->handleListUsers($request->all());
			return response()->json([
				'data' => $users,
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			return response()->json([
				'error' => $e->getMessage()
			], Response::HTTP_UNPROCESSABLE_ENTITY);
		}
	}

	/**
	 * Show the form for creating a new resource.
	 */
	public function create()
	{
		//
	}

	/**
	 * Store a newly created resource in storage.
	 */
	public function store(Request $request)
	{
		try {
			$activeUser = $this->userService->handleConvertUsers($request['employeeId'], $request['roleId']);
			return response()->json(['message' => $activeUser]);
		} catch (\Exception $e) {
			return response()->json([
				'error' => $e->getMessage()
			], Response::HTTP_UNPROCESSABLE_ENTITY);
		}
	}

	/**
	 * Display the specified resource.
	 */
	public function show(string $id)
	{
		try {
			$employee = $this->userService->handleUser($id);
			return response()->json([
				'data' => $employee,
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			return response()->json([
				'error' => $e->getMessage()
			], Response::HTTP_UNPROCESSABLE_ENTITY);
		}
	}

	/**
	 * Show the form for editing the specified resource.
	 */
	public function edit(string $id)
	{
		//
	}

	/**
	 * Update the specified resource in storage.
	 */
	public function update(Request $request, string $id)
	{
		//
	}

	/**
	 * Remove the specified resource from storage.
	 */
	public function destroy(string $id)
	{
		try {
			$employee = $this->userService->handleRemoveUser($id);
			return response()->json([
				'data' => $employee,
			], Response::HTTP_OK);
		} catch (\Exception $e) {
			return response()->json([
				'error' => $e->getMessage()
			], Response::HTTP_UNPROCESSABLE_ENTITY);
		}
	}
}
