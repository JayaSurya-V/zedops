export interface RFQInterface {
	rfq_id: string;
	project_name: string;
	request_by: string;
	rfq_created_at: string;
	pr_id: string;
	mr_id: string;
	pr_date: string;
	due_date: string;
	line_items: LineItemInterface[];
	rfq_vendors: VendorForRFQInterface[];
	notes?: string;
}

export interface LineItemInterface {
	material_id: string;
	item_code: string;
	item_name: string;
	brand: string;
	model: string;
	request_qty: string;
	description: string;
	specification: string;
	uom: string;
}

export interface VendorForRFQInterface {
	vendor_id: string;
	vendor_name: string;
	vendor_email: string;
	vendor_phone: string;
	vendor_address: string;
	quotes_status: string;
	email_subject: string;
	email_body: string;
	isMailSent: boolean;
}
