// interface.ts

export interface CollectedQuote {
	vendor_id: string;
	quote_id: string;
	material_id: string;
	item_code: string;
	item_name: string;
	brand: string;
	model: string;
	required_qty: string;
	available_qty: string;
	availability_status: string;
	uom: string;
	unit_price: string;
	total_amt: string;
}

export interface QuoteRequest {
	collected_quotes: CollectedQuote[];
	delivery_term: string;
	payment_term: string;
	inclusive_notes: string;
	exclusive_notes: string;
	attachments: any[]; // can type further if attachments have structure
	currency_type: string;
	total_quote_price: string;
}
