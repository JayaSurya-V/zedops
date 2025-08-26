<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MaterialRequestResources extends JsonResource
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
			'type' => $this->type,
			'title' => $this->title,
			'project_id' => $this->project_id ?? null,
			'project_uuid' => $this->project->project_id ?? "N/A",
			'project_name' => isset($this->project->project_name) ? $this->project->project_name : null,
			'due_date' => $this->due_date,
			'priority' => $this->priority,
			'assignee_id' => isset($this->assignee_id) ? json_decode($this->assignee_id) : null,
			'assignee_name' => $this->assignee_id ? $this->findUserNameWithId(json_decode($this->assignee_id)) : null,
			'delivery_location' => $this->delivery_location,
			'delivery_location_name' => null,
			'description' => $this->description,
			'status' => $this->status,
			'work_flow_status' => $this->status != 'Draft' ? false : true,
			'source_project_id' => $this->source_project_id,
			'source_location' => $this->source_location,
			'line_items' => isset($this->line_items) ? json_decode($this->line_items) : null,
			'created_at' => \Carbon\Carbon::parse($this->created_at)->format('M j, Y h:i A'),
			'updated_at' => \Carbon\Carbon::parse($this->updated_at)->format('M j, Y h:i A'),
			'created_by' => $this->createdBy->name ?? null,
			'updated_by' => $this->updatedBy->name ?? null,
			'items' => $this->items ? $this->items->map(function ($item) {
				return [
					'id' => $item->id,
					'material_id' => $item->material_id,
					'code' => $item->material->item_code ?? "N/A",
					'name' => $item->material->name ?? "N/A",
					'description' => $item->material->description ?? "N/A",
					'brand' => $item->material->brand ?? "N/A",
					'model' => $item->material->model ?? "N/A",
					'specification_desc' => $item->material->specification_desc ?? "N/A",
					'uom' => $item->material->uom ?? "N/A",
					'required_qty' => $item->required_qty,

				];
			}) : [],
		];
	}

	protected function findUserNameWithId($id)
	{
		if (is_array($id)) {
			return User::whereIn('id', $id)->pluck('name')->toArray();
		}
		return null;
	}
}
