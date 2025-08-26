<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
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
			'email' => $this->email ?? 'N/A',
			'email_verified_at' => $this->email_verified_at,
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($this->updated_at)->format('M j, Y h:i A'),
			'roles' => $this->roles,
		];
	}
}
