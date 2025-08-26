<?php

namespace App\Http\Controllers;

use App\Events\NotificationsEvent;
use App\Models\Notification;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class NotificationController extends Controller {
	protected $notificationService;
	public function __construct(NotificationService $notificationService) {
		$this->notificationService = $notificationService;
	}

	public function index() {
		return Inertia::render('Notifications/index');
	}

	public function allNotification(Request $request) {
		try {
			$getAllNotification = $this->notificationService->handleGetNotificationSettings($request);
			return response()->json([
				'success' => true,
				'notifications' => $getAllNotification,
			]);
		} catch (\Exception $e) {
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function trayNotification() {
		try {
			$getNotificationTray = $this->notificationService->handleGetNotificationTray();
			return response()->json([
				'success' => true,
				'notificationTray' => $getNotificationTray,
			]);
		} catch (\Exception $e) {
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			]);
		}
	}
	public function broadcast(Request $request) {
		try {
			$this->notificationService->sendNotification($request);
			return response()->json([
				'success' => true,
				'message' => 'Notification broadcasted successfully',
			]);
		} catch (\Exception $e) {
			return response()->json([
				'success' => false,
				'message' => $e->getMessage(),
			]);
		}
	}

	public function markAsReadUnread($id) {
		try {
			$this->notificationService->handleMarkAsReadUnread($id);
			return redirect()->back();
		} catch (\Exception $e) {
			return redirect()->back()->with($e->getMessage());
		}
	}
}
