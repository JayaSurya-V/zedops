<?php

namespace App\Helpers;

use App\Models\ActivityLog;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Request;

class ActivityLogger
{
	public static function log($module, $action, $recordId, $description = null, $changes = null)
	{
		try {
			ActivityLog::create([
				'user_id'    => Auth::id(),
				'module'     => $module,
				'action'     => $action,
				'record_id'  => $recordId,
				'description' => $description,
				'changes'    => $changes,
				'ip_address' => Request::ip(),
				'user_agent' => Request::userAgent(),
			]);
		} catch (\Exception $e) {
			Log::error('Error logging activity', ['error' => $e->getMessage(), 'module' => $module, 'action' => $action, 'recordId' => $recordId]);
		}
	}
}
