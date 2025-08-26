export interface Notification {
	id: number;
	title: string;
	description: string;
	created_at: string;
	url: string;
	is_read: boolean;
	type: string;
	user_id: number;
	created_by: number;
	updated_by: number;
}
