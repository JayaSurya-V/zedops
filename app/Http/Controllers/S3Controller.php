<?php

namespace App\Http\Controllers;

use App\Services\S3Service;

use Illuminate\Http\Request;

class S3Controller extends Controller {
	protected $s3Service;
	public function __construct(S3Service $s3Service) {
		$this->s3Service = $s3Service;
	}
	public function downloadFromS3(Request $request) {
		return $this->s3Service->downloadFromS3($request->all());
	}
}
