<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RFQResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		$data = [
			'id' => $this->id,
			'requested_items' =>  isset($this->rfqItems) ? $this->rfqItems->count() : 0,
			'vendor_count' => isset($this->rfqVendor) ? $this->rfqVendor->count() : 0,
			'rfq_id' => $this->rfq_number,
			'project_name' => $this->project->project_name ?? 'N/A',
			'request_by' => $this->purchaseRequest->creator->name ?? 'N/A',
			'pr_id' => $this->purchase_request_id ?? null,
			'mr_id' => $this->material_request_id ?? null,
			'pr_date' => isset($this->purchaseRequest->created_at) ? $this->purchaseRequest->created_at->format('d F Y, h:i A') : null,
			'due_date' => $this->due_date ?? null,
			'created_at' => $this->created_at->format('d F Y, h:i A'),
			'updated_at' => $this->updated_at->format('d F Y, h:i A'),
		];
		return $data;
	}
}
