export interface Inspection {
	id: number;
	name: string;
	project_name: string;
	description: string;
	inspection_type: string;
	created_at: string;
	updated_at: string;
	creator: string;
}

export interface People {
	id: number;
	name: string;
	email: string;
}

export interface InspectionFormTemplate {
	id: number;
	name: string;
	description: string;
	type: string;
	dynamic_form_id: number;
	project_id: number;
	created_by: string;
	updated_by: string;
	created_at: string;
	updated_at: string;
	signature?: string;
	form_fields: {
		id: string;
		title: string;
		details: string;
		value?: string;
		responseType: string;
		requirePhoto?: string;
		attachment?: any;
	}[];
	attachments: {
		path: string;
		filename: string;
		url: string;
		size: number;
		mime_type: string;
	}[];
}
