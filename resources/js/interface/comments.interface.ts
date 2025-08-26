export interface CommentInterface {
	id: number;
	request_id: number;
	comments: string;
	attachments: Attachments[];
	created_at: string;
	updated_at: string;
	creator: string;
	updater: string;
	creator_role: string;
	updater_role: string;
	created_by: number;
}

export interface Attachments {
	url: string;
	path: string;
	filename: string;
	size: number;
	mime_type: string;
}
