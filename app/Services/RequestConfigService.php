<?php

namespace App\Services;

use App\Repository\RequestConfigRepository;
use Exception;
use Illuminate\Support\Facades\Log;

class RequestConfigService
{
	protected $requestConfigRepository;
	public function __construct(RequestConfigRepository $requestConfigRepository)
	{
		$this->requestConfigRepository = $requestConfigRepository;
	}

	public function handleStore($request)
	{
		$request->validate([
			'request_type' => 'required|in:material_request,purchase_request,transfer_request',
			'prefix' => 'required|string|unique:request_configurations,prefix,NULL,id,request_type,' . $request->request_type,
			'next_serial_number' => 'required|integer|min:1|unique:request_configurations,next_serial_number,NULL,id,request_type,' . $request->request_type,
		]);
		return $this->requestConfigRepository->addRequestConfig([
			'request_type' => $request->request_type,
			'prefix' => $request->prefix,
			'next_serial_number' => $request->next_serial_number,
			'suffix' => now()->format('Y'),
		]);
	}

	public function getConfig($requestType)
	{
		return $this->requestConfigRepository->getConfig($requestType);
	}

	public function destroy($id)
	{
		$requestConfig = $this->requestConfigRepository->find($id);
		if (!$requestConfig) {
			throw new Exception('Request configuration not found');
		}
		return $requestConfig->delete();
	}

	public function update($id, $request)
	{
		$requestConfig = $this->requestConfigRepository->find($id);
		if (!$requestConfig || $requestConfig->request_type != $request->request_type) {
			throw new Exception('Request configuration not found');
		}
		$request->validate([
			'request_type' => 'required|in:material_request,purchase_request,transfer_request',
			'prefix' => 'required|string|unique:request_configurations,prefix,NULL,id,request_type,' . $request->request_type,
			'next_serial_number' => 'required|integer|min:1|unique:request_configurations,next_serial_number,NULL,id,request_type,' . $request->request_type,
		]);
		return $this->requestConfigRepository->update($id, [
			'request_type' => $request->request_type,
			'prefix' => $request->prefix,
			'next_serial_number' => $request->next_serial_number,
			'suffix' => now()->format('Y'),
		]);
	}

	public function generateRequestNumber($requestType, $increment = 1)
	{
		$requestConfig = $this->requestConfigRepository->getConfig($requestType);
		if (!$requestConfig) {
			throw new Exception("{$requestType} Request configuration not found");
		}
		Log::info("Request Config: " . $requestConfig->next_serial_number);
		$increment = $requestConfig->next_serial_number + $increment;
		Log::info("Increment: " . $increment);
		return $requestConfig->prefix . '-' . $increment . '-' . $requestConfig->suffix;
	}
}
