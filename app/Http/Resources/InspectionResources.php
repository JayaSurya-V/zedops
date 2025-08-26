<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InspectionResources extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		return [
			'id' => $this->id,
			'name' => $this->name ?? 'N/A',
			'description' => $this->description ?? 'N/A',
			'project_name' => $this->project->project_id . ' - ' . $this->project->project_name ?? 'N/A',
			'project_id' => $this->project->id ?? 'N/A',
			'inspection_type' => str_replace('-', ' ', $this->inspection_type) ?? 'N/A',
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($this->updated_at)->format('M j, Y h:i A'),
			'creator' => $this->creator->name,
			'updater' => $this->updater->name,
		];
	}
}
