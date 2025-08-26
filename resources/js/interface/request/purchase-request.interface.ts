export interface PurchaseRequestItemInterface {
	id: number;
	purchase_request_id: number;
	purchase_id: number;
	specifications: string;
	required_qty: string;
	notes: string;
	code: string;
	name: string;
	brand?: any | null;
	model: string | null;
	uom?: any | null;
	description?: string | null;
	specification_desc?: string | null;
	requested_quantity: number;
	approved_quantity?: number | null;
	delivered_quantity?: number | null;
	status_value: string;
	transfer_status: string;
	created_at: string | null;
	updated_at: string | null;
}

export interface PurchaseRequestInterface {
	id: number;
	request_id: string;
	type: string;
	title: string;
	project_id: number;
	project_uuid?: number | null
	project_name: string;
	source_project_id: number | null;
	source_location: string | null;
	due_date: string;
	priority: string;
	delivery_location: string | null;
	delivery_location_id: string | null;
	delivery_location_name: string | null;
	description: string;
	status: string;
	assignee_name: string[] | null;
	work_flow_status?: boolean | null;
	created_by: number | null;
	updated_by: number | null;
	created_at: string;
	updated_at: string;
	material_request_id?: string | null;
	mr_created_date?: string | null;
	items: PurchaseRequestItemInterface[];
	rfq_items: any[];
}

export interface PurchaseRequestListResponseInterface {
	message: string;
	data: PurchaseRequestInterface[];
}
