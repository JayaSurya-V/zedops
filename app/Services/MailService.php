<?php

namespace App\Services;

use App\Mail\RfqVendorMail;
use App\Models\Vendor;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use App\Repository\RFQRepository;
use App\Services\RFQService;
use Illuminate\Support\Facades\Auth;

class MailService
{
	protected $rfqRepository;
	protected $rfqService;

	public function __construct(RFQRepository $rfqRepository, RFQService $rfqService)
	{
		$this->rfqRepository = $rfqRepository;
		$this->rfqService = $rfqService;
	}
	public function sendRfqToVendors($request)
	{
		$validate = $request->validate([
			'rfq_id' => 'required|exists:rfqs,id|exists:rfq_vendors,rfq_id',
			'rfq_vendor_id' => 'required|exists:rfq_vendors',
			'email_subject' => 'required|string',
			'email_body' => 'required|string',
			'cc_email' => 'nullable|array',
			'cc_email.*' => 'email',
		]);
		$vendor = $this->rfqRepository->findRfqVendor($validate['rfq_vendor_id'], $validate['rfq_id']);
		if (!$vendor) {
			return throw new \Exception('Vendor not found');
		}
		if ($vendor->status == 'mail_sent' || $vendor->status == 'quotes_received' || $vendor->status == 'awaiting_quotes' || $vendor->status == 'closed') {
			return throw new \Exception('Mail already sent');
		}
		$user = Auth::user();
		$this->rfqService->createMultipleQuotation($validate);
		$vendor->update([
			'status' => 'mail_sent',
			'email_subject' => $validate['email_subject'],
			'email_body' => json_encode($validate['email_body']) ?? null,
			'email_cc' => json_encode($validate['cc_email']) ?? null,
			'email_sent_at' => now(),
			'email_sent' => true,
			'updated_by' => $user->id,
		]);

		return $vendor;
	}

	public function sendQuotationMailToVendor($data)
	{
		$emailData = [
			'subject' => $data['email_subject'],
			'body' => $data['email_body'],
		];

		$mail = Mail::to($data['email']);

		if (isset($data['cc_email'])) {
			$mail->cc($data['cc_email']);
		}

		$mail->send(new RfqVendorMail($emailData));
	}
}
