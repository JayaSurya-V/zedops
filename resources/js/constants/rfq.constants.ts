import { RFQInterface } from '../interface/procurement/rfq.intercface';

export const rfqs: RFQInterface = {
	rfq_id: 'RFQ-001',
	project_name: 'Office Renovation Project',
	request_by: 'John Doe',
	rfq_created_at: '2025-08-27T10:30:00Z',
	pr_id: 'PR-2025-001',
	mr_id: 'MR-789',
	pr_date: '2025-08-25',
	due_date: '2025-09-05',
	line_items: [
		{
			material_id: 'CEM-1002',
			item_code: 'IC-001',
			item_name: 'Cement Bag',
			brand: 'UltraTech',
			model: 'OPC 43 Grade',
			request_qty: '100',
			description: 'High strength cement for construction',
			specification: '50kg bag',
			uom: 'Bag',
		},
		{
			material_id: 'STL-2000',
			item_code: 'IC-002',
			item_name: 'Steel Rod',
			brand: 'Tata Steel',
			model: 'Fe500D',
			request_qty: '200',
			description: 'Reinforcement steel rod',
			specification: '12mm diameter',
			uom: 'Kg',
		},
	],
	rfq_vendor: [
		{
			vendor_id: 'VEND-001',
			vendor_name: 'ABC Suppliers',
			email: 'sales@abcsuppliers.com',
			phone: '+91-9876543210',
			address: '123, Industrial Area, Chennai, India',
			quotes_status: 'Quote Collected',
			email_subject: 'RFQ for Construction Materials',
			email_body: 'Dear Vendor, please provide your best quote for the attached RFQ items.',
            isMailSent:true
		},
		{
			vendor_id: 'VEND-002',
			vendor_name: 'XYZ Traders',
			email: 'contact@xyztraders.com',
			phone: '+91-9123456780',
			address: '456, Market Road, Bangalore, India',
			quotes_status: 'Mail Sent',
			email_subject: 'RFQ Request for Cement & Steel',
			email_body: 'Please share your quotation for the required materials.',
            isMailSent:false
		},
	],
};
