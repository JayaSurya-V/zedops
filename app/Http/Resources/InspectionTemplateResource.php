<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InspectionTemplateResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		return [
			'id' => $this->inspectionTemplate->id,
			'name' => $this->inspectionTemplate->name ?? 'N/A',
			'description' => $this->inspectionTemplate->description ?? 'N/A',
			'type' => $this->inspectionTemplate->type ?? 'N/A',
			'created_by' => $this->inspectionTemplate->creator->name ?? 'N/A',
			'updated_by' => $this->inspectionTemplate->updater->name ?? 'N/A',
			'enabled' => $this->inspectionTemplate->enabled ?? 'N/A',
			'created_at' => \Carbon\Carbon::parse($this->inspectionTemplate->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($this->inspectionTemplate->updated_at)->format('M j, Y h:i A'),
		];
	}
}
