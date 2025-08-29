<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PurchaseRequestResource extends JsonResource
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
			'title' => $this->title,
			'project_id' => $this->project_id,
			'project_uuid' => $this->project->project_id ?? "N/A",
			'project_name' => $this->project->project_name ?? "N/A",
			'source_project_id' => $this->source_project_id,
			'source_location' => $this->source_location,
			'assignee_id' => isset($this->assignee_id) ? json_decode($this->assignee_id) : null,
			'assignee_name' => $this->assignee_id ? $this->findUserNameWithId(json_decode($this->assignee_id)) : null,
			'due_date' => $this->due_date,
			'priority' => $this->priority,
			'delivery_location' => $this->delivery_location,
			'delivery_location_name' => null,
			'description' => $this->description,
			'status' => $this->status,
			'work_flow_status' => $this->status != 'Draft' ? false : true,
			'created_by' => $this->creator->name ?? null,
			'updated_by' => $this->updater->name ?? null,
			'material_request_id' => $this->material_request_id,
			'material_name' => $this->material_request_id,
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
			'rfq_items' =>  $this->rfqs ? $this->rfqs->map(function ($item) {
				return [
					'id' => $item->id,
					'rfq_number' => $item->rfq_number,
					'title' => $item->title,
					'due_date' => $item->due_date,
					'notes' => $item->notes,
					'material_request_id' => $item->material_request_id,
					'purchase_request_id' => $item->purchase_request_id,
					'line_items_count' => $item->rfqItems->count(),
					'vendor_count' => $item->rfqVendor->count(),
					'status' => $item->status,
					'created_by' => $item->creator->name,
					'updated_by' => $item->updater->name,
					'created_at' => $item->created_at,
					'updated_at' => $item->updated_at,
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
