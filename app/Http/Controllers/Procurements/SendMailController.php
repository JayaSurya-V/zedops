<?php

namespace App\Http\Controllers\Procurements;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\MailService;
use Illuminate\Support\Facades\Log;

class SendMailController extends Controller
{
	protected $mailService;

	public function __construct(MailService $mailService)
	{
		$this->mailService = $mailService;
	}

	public function sendMailToVendors(Request $request)
	{
		try {
			$this->mailService->sendRfqToVendors($request);
			return response()->json(['message' => 'Mail sent successfully']);
		} catch (\Exception $e) {
			Log::error($e->getMessage());
			return response()->json(['message' => $e->getMessage()], 500);
		}
	}
}
