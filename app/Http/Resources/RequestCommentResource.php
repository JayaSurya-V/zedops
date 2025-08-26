<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RequestCommentResource extends JsonResource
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
			'request_id' => $this->request_id,
			'comments' => $this->comments ?? 'N/A',
			'attachments' => json_decode($this->attachments),
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($this->updated_at)->format('M j, Y h:i A'),
			'creator' => $this->creator->name,
			'updater' => $this->updater->name,
			'creator_role' => $this->creator->roles->first()->name,
			'updater_role' => $this->updater->roles->first()->name,
			'created_by' => $this->creator->id,
		];
	}
}
