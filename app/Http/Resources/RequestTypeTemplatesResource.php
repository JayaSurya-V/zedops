<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RequestTypeTemplatesResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		return [
			'id' => $this->requestTemplates->id,
			'name' => $this->requestTemplates->name ?? 'N/A',
			'description' => $this->requestTemplates->description ?? 'N/A',
			'request_id' => $this->requestTemplates->request_id,
			'number_prefix' => $this->requestTemplates->number_prefix,
			'created_by' => $this->requestTemplates->creator->name ?? 'N/A',
			'updated_by' => $this->requestTemplates->updater->name ?? 'N/A',
			'created_at' => $this->requestTemplates->created_at->diffForHumans(),
			'updated_at' => $this->requestTemplates->updated_at->diffForHumans(),
		];
	}
}
