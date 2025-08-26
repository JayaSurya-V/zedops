<?php

namespace App\Http\Controllers;

use App\Models\TimeCard;
use Illuminate\Http\Request;
use App\Services\TimeCardService;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PeopleManagementController extends Controller
{
	protected $timeCardService;

	public function __construct(TimeCardService $timeCardService)
	{
		$this->timeCardService = $timeCardService;
	}
	public function createTimeCard(Request $request)
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('time_cards.none')) {
			return redirect()->route('404');
		}
		try {
			$this->timeCardService->createTimeCard($request);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->withErrors($e->getMessage());
		}
	}

	public function index(Request $request)
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('time_cards.none')) {
			return redirect()->route('404');
		}
		$timeCards = $this->timeCardService->findAllTimeCards($request);
		return Inertia::render('PeopleManagement/TimeCards/TimeCardsListPage', ['timeCards' => $timeCards]);
	}

	public function editTimeCard(Request $request, TimeCard $timeCardId)
	{
		$user = Auth::user();
		if ($user->hasPermissionTo('time_cards.none')) {
			return redirect()->route('404');
		}
		$this->timeCardService->updateTimeCard($request, $timeCardId);
		return redirect()->back();
	}
}
