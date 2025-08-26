export interface DailyLogFormData {
	id?: number | string;
	project_id?: string;
	project_name?: string;
	arrival_date?: string;
	arrival_time?: string;
	departure_time?: string;
	task_performed?: string;
}

export interface DailyLogAddFormData {
	id?: number | string;
	projectId?: string;
	projectName?: string;
	arrivalDate?: string;
	arrivalTime?: string;
	departure_time?: string;
	task_performed?: string;
}

export interface DailyLogWeatherFormData {
	id?: number | string;
	temperature?: string;
	conditions?: string;
	weather_notes?: string;
}
