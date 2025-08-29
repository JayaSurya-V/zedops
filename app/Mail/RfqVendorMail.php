<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Notifications\Messages\MailMessage;

class RfqVendorMail extends Mailable
{
	use Queueable, SerializesModels;
	public $emailData;
	/**
	 * Create a new message instance.
	 */
	public function __construct($emailData)
	{
		$this->emailData = $emailData;
	}

	/**
	 * Get the message envelope.
	 */
	public function envelope(): Envelope
	{
		return new Envelope(
			subject: 'Rfq Vendor Mail',
		);
	}

	/**
	 * Get the message content definition.
	 */
	public function content(): Content
	{
		return new Content(
			view: 'mail.rfq_vendor_mail',
		);
	}

	public function toMail($notifiable)
	{
		return (new MailMessage)
			->subject($this->emailData['subject'])
			->greeting('Hello')
			->line($this->emailData['body'])
			->salutation('Best regards, Zedops Team');
	}

	/**
	 * Get the attachments for the message.
	 *
	 * @return array<int, \Illuminate\Mail\Mailables\Attachment>
	 */
	public function attachments(): array
	{
		return [];
	}
}
