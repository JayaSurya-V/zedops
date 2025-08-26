<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RfqQuotationResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @return array<string, mixed>
	 */
	public function toArray(Request $request): array
	{
		return [
			'vendor_id' => $this->rfq_vendor_id,
			'vendor_name' => $this->whenLoaded('vendor', function () {
				return $this->vendor->name;
			}),
			'due_date' => isset($this->rfq->purchaseRequest->due_date) ? $this->rfq->purchaseRequest->due_date : null,
			'quote_collected_date' =>  $this->quotations ? $this->quotations->map(function ($quotation) {
				return $quotation->quoted_at;
			})->last() ?? null : null,
			'total_amount' => $this->quotations ? $this->quotations->map(function ($quotation) {
				return $quotation->total_amount;
			})->sum() ?? null : null,
			'valid_until_date' => $this->valid_until_date ?? null,
			'status' => $this->status ?? null,
		];
	}
}
