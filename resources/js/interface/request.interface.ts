export interface requestTemplate {
	id: number;
	request_id: string;
	request_type_id: number;
	name: string;
	number_prefix: string;
	description: string | null;
	attachments: string[] | null;
	notification_users_data?: {
		fieldId: string;
		userIds: string[];
		enable: boolean;
	}[];
	dynamic_section_fields: {
		id?: number;
		section: string;
		isDynamic: boolean;
		fields: {
			id: number | string;
			name: string;
			fieldType: string;
			value: string | number | boolean | null;
			enabled: boolean;
			required: boolean;
			showInForm: boolean;
			disabled: boolean;
		}[];
	}[];
	status: 'open' | 'inProgress' | 'closed' | 'draft';
	created_by: string;
	updated_by: string;
	created_at: string;
	updated_at: string;
}
