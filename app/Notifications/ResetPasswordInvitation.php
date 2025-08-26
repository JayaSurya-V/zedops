<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ResetPasswordInvitation extends Notification {
	use Queueable;
	public $token;

	/**
	 * Create a new notification instance.
	 */
	public function __construct($token) {
		$this->token = $token;
	}

	/**
	 * Get the notification's delivery channels.
	 *
	 * @return array<int, string>
	 */
	public function via(object $notifiable): array {
		return ['mail'];
	}

	/**
	 * Get the mail representation of the notification.
	 */
	public function toMail(object $notifiable): MailMessage {
		return (new MailMessage())
			->subject('Zedops - You Have Been Invited to Set Up Your Account')
			->greeting('Hello ' . $notifiable->name . ',')
			->line(
				'You have been invited to set up your Zedops account. Click the button below to set your password and get started.',
			)
			->action(
				'Set Password',
				url(
					route(
						'password.reset',
						[
							'token' => $this->token,
							'email' => $notifiable->email,
						],
						false,
					),
				),
			)
			->line('If you did not expect this email, you can ignore it.')
			->salutation('Best regards, Zedops Team');
	}

	/**
	 * Get the array representation of the notification.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(object $notifiable): array {
		return [
				//
			];
	}
}
