<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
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
			'project_id' => $this->project_id,
			'project_name' => $this->project_name ?? 'N/A',
			'status' => str_replace('_', ' ', $this->status) ?? 'N/A',
			'customer_id' => $this->customer_id,
			'type' => $this->type ?? 'N/A',
			'project_value' => $this->project_value ?? 'N/A',
			'start_date' => $this->start_date,
			'end_date' => $this->end_date,
			'dynamic_values' => $this->dynamic_values,
			'created_by' => $this->creator->name ?? 'N/A',
			'updated_by' => $this->updater->name ?? 'N/A',
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($this->updated_at)->format('M j, Y h:i A'),
			'currency_id' => $this->currency_id,
			'customer' => $this->customer,
		];
	}
}
