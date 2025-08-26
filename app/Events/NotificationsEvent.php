<?php

namespace App\Events;

// use App\Models\Notification;

use App\Http\Resources\NotificationResource;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NotificationsEvent implements ShouldBroadcastNow {
	use Dispatchable, InteractsWithSockets, SerializesModels;

	/**
	 * Create a new event instance.
	 */
	public $user;
	public $notification;
	public function __construct(User $user, Notification $notification) {
		$this->user = $user;
		$this->notification = $notification;
	}

	/**
	 * Get the channels the event should broadcast on.
	 *
	 * @return array<int, \Illuminate\Broadcasting\Channel>
	 */
	public function broadcastOn(): array {
		return [new PrivateChannel('users.' . $this->user->id)];
	}

	public function broadcastWith(): array {
		return [
			'notification' => NotificationResource::make($this->notification),
			'user' => $this->user,
		];
	}
}
