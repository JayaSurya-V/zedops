<?php

namespace App\Repository;

use App\Models\RequestConfiguration;

class RequestConfigRepository
{
	public function getConfig($requestType)
	{
		return RequestConfiguration::where('request_type', $requestType)->first();
	}

	public function addRequestConfig($data)
	{
		return RequestConfiguration::create($data);
	}

	public function find($id)
	{
		return RequestConfiguration::find($id);
	}

	public function update($id, $data)
	{
		return RequestConfiguration::find($id)->update($data);
	}
}
