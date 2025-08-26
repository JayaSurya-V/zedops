export interface TimeCardsInterface {
	id: number | string;
	project_id?: number | string;
	check_in: string;
	check_out: string;
	paused_duration: string;
	total_working_hours: string | null;
	cost_code: string;
	task_notes: string | null;
	status: string;
	is_injury: number | boolean;
	created_by?: number;
	updated_by?: number;
	created_at?: string;
	updated_at?: string;
	creator?: {
		id: number;
		name: string;
	};
	project?: {
		id: number;
		project_name: string;
	};
}
