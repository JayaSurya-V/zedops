<?php

namespace App\Repository;

use App\Models\Notification;
use Illuminate\Support\Facades\Auth;

class NotificationRepository {
	public function allNotification($start, $end) {
		return Notification::where('user_id', Auth::id())->orderByDesc('created_at')->get()->slice($start, $end);
	}

	public function allNotificationTray() {
		return Notification::where('user_id', Auth::id())
			->where('is_read', true)
			->orderByDesc('created_at')
			->latest()
			->take(2)
			->get();
	}

	public function createNotification($notification) {
		return Notification::create($notification);
	}

	public function createBulkNotification($notifications) {
		return Notification::insert($notifications);
	}

	public function markAsReadUnreadNotification($notificationId) {
		$findNotification = Notification::where('id', $notificationId)->first();
		if ($findNotification) {
			return $findNotification->update(['is_read' => !$findNotification->is_read]);
		}
		return false;
	}
}
