<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

use function Pest\Laravel\json;

class RequestsResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		return [
			'id' => $this->id ?? null,
			'request_name' => $this->name ?? 'N/A',
			'number_prefix' => $this->number_prefix ?? 'N/A',
			'status' => $this->status ?? 'N/A',
			'request_id' => $this->request_id ?? 'N/A',
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'last_activity' => \Carbon\Carbon::parse($this->updated_at)->format('M j, Y h:i A'),
			'created_by' => $this->creator->name ?? null,
			// 'dynamic_fields' => json_decode($this->dynamic_fields),
			'items' => $this->structureItems(),
			// 'updater' => $this->updater->name ?? null,
			'project' => $this->project->project_id . ' - ' . $this->project->project_name ?? null,
			'project_id' => $this->project->id ?? null,
			'comments' => $this->comments ?? null,
			'rfq' => $this->rfq->id ?? null,
		];
	}
	private function structureItems()
	{
		return collect(json_decode($this->dynamic_fields)->dynamicSectionFields)
			->where('section', 'Items')
			->flatMap(function ($section) {
				$rows = [];

				// Add main top-level fields as the first row (if exists)
				if (!empty($section->fields)) {
					$mainRow = collect($section->fields)->mapWithKeys(function ($field) {
						$value = isset($field->labels) ? implode(', ', $field->labels) : $field->value;
						return [$field->name => $value];
					})->toArray();

					$rows[] = $mainRow;
				}

				// Add children fields as individual rows
				$childrenRows = collect($section->children ?? [])->map(function ($child) {
					return collect($child->fields ?? [])->mapWithKeys(function ($field) {
						$value = isset($field->labels) ? implode(', ', $field->labels) : $field->value;
						return [$field->name => $value];
					})->toArray();
				});

				return collect($rows)->concat($childrenRows);
			})
			->values()
			->toArray();
	}
}
