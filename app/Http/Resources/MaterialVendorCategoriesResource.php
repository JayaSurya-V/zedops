<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Log;

class MaterialVendorCategoriesResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		$entity = $this->entity[0] ?? null;

		if (!is_object($entity)) {
			return [];
		}

		return [
			'id' => $entity->id,
			'name' => $entity->name,
			'email' => $entity->email,
			'phone' => $entity->phone,
			'address' => $entity->address,
		];
	}
}
