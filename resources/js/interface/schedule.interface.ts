export interface ProjectActivityInterface {
	activity_id: string;
	activity_name: string;
	original_duration: string;
	bl1_start: string;
	bl2_start: string;
	level?: number;
	parent_id?: string;
	progress?: number;
	status?: 'not-started' | 'in-progress' | 'completed' | 'delayed';
	dependencies?: string[];
	resources?: string[];
	end_date?: string;
}

export interface GanttViewModeInterface {
	type: 'weekly' | 'monthly' | 'table';
	label: string;
}

export interface TimelineColumnInterface {
	date: Date;
	label: string;
	isToday?: boolean;
}
