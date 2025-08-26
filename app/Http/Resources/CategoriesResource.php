<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoriesResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		$mainCategory = [
			'id' => $this->id,
			'name' => $this->name,
			'description' => $this->description,
			'code_prefix' => $this->code_prefix,
			'starting_serial_no' => $this->starting_serial_no,
			'created_at' => $this->created_at ? $this->created_at->format('M j, Y h:i A') : null,
			'updated_at' => $this->updated_at ? $this->updated_at->format('M j, Y h:i A') : null,
			'is_main_category' => $this->is_main_category,
			'created_by' => $this->creator->name ?? 'N/A',
			'updated_by' => $this->updater->name ?? 'N/A',
			'sub_categories' => $this->children->map(function ($child) {
				return [
					'id' => $child->id,
					'parent_id' => $child->parent_id,
					'name' => $child->name,
					'description' => $child->description,
					'created_at' => $child->created_at ? $child->created_at->format('M j, Y h:i A') : null,
					'updated_at' => $child->updated_at ? $child->updated_at->format('M j, Y h:i A') : null,
					'created_by' => $child->creator->name ?? 'N/A',
					'updated_by' => $child->updater->name ?? 'N/A',
				];
			})
		];
		$subCategory = [
			'id' => $this->id,
			'parent_id' => $this->parent_id,
			'name' => $this->name,
			'description' => $this->description,
			'created_at' => $this->created_at ? $this->created_at->format('M j, Y h:i A') : null,
			'updated_at' => $this->updated_at ? $this->updated_at->format('M j, Y h:i A') : null,
			'created_by' => $this->creator->name ?? 'N/A',
			'updated_by' => $this->updater->name ?? 'N/A',
		];
		return $this->is_main_category ? $mainCategory : $subCategory;
	}
}
