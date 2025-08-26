export interface PurchaseOrder {
	id: number;
	po_id: string;
	po_description: string;
	vendor_name: string;
	project_name: string;
	total_price?: string;
	total_items?: string;
	created_by?: string;
	status?: string;
	statusValue?: string;
	created_at: string;
	updated_at: string;
}
