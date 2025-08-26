<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Log;

class RequestTypeTemplateResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		Log::info($this->requestType);
		return [
			'id' => $this->id,
			'request_id' => $this->request_id,
			'name' => $this->name ?? 'N/A',
			'number_prefix' => $this->number_prefix ?? 'N/A',
			'created_by' => $this->creator->name ?? 'N/A',
			'updated_by' => $this->updater->name ?? 'N/A',
			'projects_assigned' => $this->RequestTemplateProjects->count(),
			'request_type' => $this->requestType->name ?? 'N/A',
			'project_lists' => $this->RequestTemplateProjects->pluck('project_id')->toArray(),
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($this->updated_at)->format('M j, Y h:i A'),
		];
	}
}
