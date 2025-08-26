<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EmployeeResource extends JsonResource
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
			'first_name' => $this->first_name ?? 'N/A',
			'last_name' => $this->last_name ?? 'N/A',
			'email' => $this->email ?? 'N/A',
			'phone' => $this->phone ?? 'N/A',
			'type' => $this->employment_type ?? 'N/A',
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'job_title' => $this->job_title ?? 'N/A',
			'classification' => $this->classification ?? null,
			'emp_id' => $this->emp_id ?? null,
			'is_user' => $this->user_id ? 'Yes' : 'No',
			'emergency_contact_name' => $this->emergency_contact_name ?? 'N/A',
			'emergency_contact_relationship' => $this->emergency_contact_relationship ?? 'N/A',
			'dynamic_values' => $this->dynamic_values ?? '[]',
			'emergency_contact_phone' => $this->emergency_contact_phone ?? 'N/A',
		];
	}
}
