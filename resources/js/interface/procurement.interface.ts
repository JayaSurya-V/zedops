export interface MaterialRequest {
	id: string;
	project?: string;
	project_id?: string;
	projectName: string;
	items: MaterialRequestItem[];
	status: 'Open' | 'Processing' | 'Closed';
	createdBy: string;
	createdAt: Date;
	rfq?: string;
}

export interface MaterialRequestItem {
	id: string;
	name: string;
	description: string;
	quantity: number;
	unit: string;
}

export interface RFQ {
	id: string;
	title: string;
	materialRequestId?: string;
	items: RFQItem[];
	vendors: string[];
	content: string;
	dueDate: Date;
	status: RFQStatus;
	createdAt: Date;
}

export type RFQStatus =
	| 'Draft'
	| 'Sent to Vendor'
	| 'Awaiting Quotes'
	| 'Quotes Received'
	| 'Vendor Selected'
	| 'Closed';

export interface RFQItem {
	id?: string;
	name: string;
	description: string;
	quantity: number;
	unit: string;
	selectedVendors?: string[]; // For vendor selection per item
	deliveryDeadline: Date;
	materialRequestItemId?: string;
}

export interface Vendor {
	id: string;
	name: string;
	email: string;
	phone?: string;
	address?: string;
}

export interface Quote {
	id: string;
	rfqId: string;
	vendorId: string;
	vendorName: string;
	items: QuoteItem[];
	totalPrice: number;
	deliveryTimeline: string;
	paymentTerms: string;
	notes?: string;
	status: 'Not Entered' | 'Submitted' | 'Approved' | 'Rejected';
	createdAt: Date;
}

export interface QuoteItem {
	id: string;
	rfqItemId: string;
	name: string;
	unitPrice: number;
	quantity: number;
	totalPrice: number;
	deliveryTimeline?: string;
}

export interface Notification {
	id: string;
	title: string;
	message: string;
	type: 'info' | 'success' | 'warning' | 'error';
	read: boolean;
	createdAt: Date;
}
