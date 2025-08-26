<?php

namespace App\Services;

use App\Events\NotificationsEvent;
use App\Http\Resources\NotificationResource;
use App\Models\Notification;
use App\Models\User;
use App\Repository\NotificationRepository;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class NotificationService
{
	private $notificationRepository;

	public function __construct(NotificationRepository $notificationRepository)
	{
		$this->notificationRepository = $notificationRepository;
	}

	private $NOTIFICATION_PANEL_DATA = [
		'incident' => [
			'title' => 'New Safety Incident Reported',
			'description' => 'A new safety incident has been reported and needs your attention',
		],
		'incident_assigned' => [
			'title' => 'New Safety Incident Assigned',
			'description' => 'A new safety incident has been assigned to you and needs your attention',
		],
		'incident_removed' => [
			'title' => 'Safety Incident Removed',
			'description' => 'A safety incident has been removed and you will no longer receive notifications about it',
		],
		'inspection' => [
			'title' => 'New Inspection Scheduled',
			'description' => 'A new inspection has been scheduled and you have been assigned as an inspector',
		],
		'project_assigned' => [
			'title' => 'New Project Assignment',
			'description' =>
			'You have been assigned to a new project and will receive notifications about project updates',
		],
		'project_removed' => [
			'title' => 'Project Assignment Removed',
			'description' =>
			'You have been removed from a project and will no longer receive notifications about project updates',
		],
		'work_log_assigned' => [
			'title' => 'New Work Log Assignment',
			'description' => 'You have been assigned to a new work log and need to complete the tasks assigned to you',
		],
		'people_on_site' => [
			'title' => 'New People Onsite Assignment',
			'description' => 'You have been assigned to People onsite on daily log in this',
		],
		'issue_concern_add' => [
			'title' => 'New Issue Concern Added',
			'description' => 'A new issue has been added and needs your attention on',
		],
	];

	private function broadcast($user, $notification)
	{
		$user = User::find($user);
		$notification = Notification::find($notification);
		if ($user && $notification) {
			broadcast(new NotificationsEvent($user, $notification));
		}
		return;
	}

	public function sendNotification($request)
	{
		$validate = $request->validate([
			'notification_id' => 'required|exists:notifications,id',
			'user_id' => 'required|exists:users,id',
		]);
		return $this->broadcast($validate['user_id'], $validate['notification_id']);
	}

	public function send($notificationType)
	{
		if (in_array($notificationType, ['notificationPanel', 'email'])) {
			$this->sendNotification($notificationType);
		}
		if (in_array($notificationType, ['notificationPanel', 'email'])) {
			$this->sendEmail($notificationType);
		}
		return;
	}

	private function sendEmail($notificationType) {}

	public function handleGetNotificationSettings($request)
	{
		[$start, $end] = explode('-', $request['limit']);

		$start = (int) $start;
		$end = (int) $end;
		$limit = $end - $start;
		$collection = $this->notificationRepository->allNotification($start, $limit);

		return NotificationResource::collection($collection);
	}

	public function handleGetNotificationTray()
	{
		$collection = $this->notificationRepository->allNotificationTray();
		return NotificationResource::collection($collection);
	}

	public function handleSendNotification($notification)
	{
		Log::info('notification init');
		$user = Auth::id();
		try {
			$modified = [
				'type' => $notification['type'],
				'title' => $notification['title'],
				'description' => $notification['description'],
				'url' => $notification['url'],
				'user_id' => $notification['user_id'],
				'created_by' => $user,
				'updated_by' => $user,
				'created_at' => now(),
				'updated_at' => now(),
			];
			$notificationCreated = $this->notificationRepository->createNotification($modified);
			$this->broadcast($notificationCreated->user_id, $notificationCreated->id);
			Log::info('notification end');
			return $notificationCreated;
		} catch (\Exception $e) {
			Log::error($e->getMessage());
		}
	}

	public function handleCreateNotificationForMultipleUser($notification)
	{
		$user = Auth::id();
		try {
			foreach ($notification['user_id'] as $user) {
				$notificationData = $this->NOTIFICATION_PANEL_DATA[$notification['type']];
				$notificationCreated = $this->notificationRepository->createNotification([
					'type' => $notification['type'],
					'title' => $notificationData['title'],
					'description' => $notificationData['description'] . ' ' . $notification['message'],
					'url' => $notification['url'],
					'user_id' => $user,
					'created_by' => $user,
					'updated_by' => $user,
					'created_at' => now(),
					'updated_at' => now(),
				]);
				$this->broadcast($notificationCreated->user_id, $notificationCreated->id);
			}
		} catch (\Exception $e) {
			Log::error($e->getMessage());
		}
	}

	public function handleMarkAsReadUnread($id)
	{
		return $this->notificationRepository->markAsReadUnreadNotification($id);
	}

	public function handleCreateNotificationForMultipleUserCustom($notification)
	{
		Log::info('notification init');
		$user = Auth::id();
		try {
			foreach ($notification['user_id'] as $user) {
				$notificationCreated = $this->notificationRepository->createNotification([
					'type' => $notification['type'],
					'title' => $notification['title'],
					'description' => $notification['description'],
					'url' => $notification['url'],
					'user_id' => $user,
					'created_by' => $user,
					'updated_by' => $user,
					'created_at' => now(),
					'updated_at' => now(),
				]);
				$this->broadcast($notificationCreated->user_id, $notificationCreated->id);
				Log::info('notification end');
			}
		} catch (\Exception $e) {
			Log::error($e->getMessage());
		}
	}
}
