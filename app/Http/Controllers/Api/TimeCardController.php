<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\TimeCardService;
use Illuminate\Support\Facades\Auth;
use App\Models\TimeCard;
use Illuminate\Support\Facades\Log;

class TimeCardController extends Controller
{


	protected $timeCardService;

	public function __construct(TimeCardService $timeCardService)
	{
		$this->timeCardService = $timeCardService;
	}
	public function index(Request $request)
	{
		try {
			$user = Auth::user();
			if ($user->hasPermissionTo('time_cards.none')) {
				throw new \Exception('You do not have permission to access this resource.');
			}
			$timeCards = $this->timeCardService->findAllTimeCards($request);
			return response()->json([
				'message' => 'Time cards retrieved successfully.',
				'status' => true,
				'timeCards' => $timeCards,
			]);
		} catch (\Exception $e) {
			return response()->json([
				'message' => $e->getMessage(),
				'status' => false,
			]);
		}
	}
	public function createTimeCard(Request $request)
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('time_cards.none')) {
			throw new \Exception('You do not have permission to access this resource.');
		}
		try {
			$timeCard = $this->timeCardService->createTimeCard($request);
			return response()->json([
				'message' => 'Time card created successfully.',
				'status' => true,
				'timecard' => $timeCard


			]);
		} catch (\Exception $e) {
			return response()->json([
				'message' => $e->getMessage(),
				'status' => false,
			]);
		}
	}

	public function editTimeCard(Request $request, TimeCard $timeCardId)
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('time_cards.none')) {
			throw new \Exception('You do not have permission to access this resource.');
		}
		try {
			$this->timeCardService->updateTimeCard($request, $timeCardId);
			return response()->json([
				'message' => 'Time card updated successfully.',
				'status' => true,
			]);
		} catch (\Exception $e) {
			return response()->json([
				'message' => $e->getMessage(),
				'status' => false,
			]);
		}
	}

	public function getTimeCardById()
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('time_cards.none')) {
			throw new \Exception('You do not have permission to access this resource.');
		}
		try {
			$timeCard = $this->timeCardService->findTodayTimeCard($user->id);
			return response()->json([
				'message' => 'Time card retrieved successfully.',
				'status' => true,
				'timeCard' => $timeCard,
			]);
		} catch (\Exception $e) {
			return response()->json([
				'message' => $e->getMessage(),
				'status' => false,
			]);
		}
	}
}
