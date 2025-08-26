import { Person } from './projectmanagement.interface';

export interface Incident {
	id: number;
	project_id: number;
	incident_name: string;
	status: string;
	recordable: number;
	attachments: string | null;
	incident_date: string;
	incident_time: string;
	illness_injury_type: string;
	incident_location: string;
	employee_ids: string;
	date_of_hire: string;
	injury_description: string;
	activity_prior: string;
	incident_recount: string;
	body_effect: string;
	harm_source: string;
	treated_in_er: boolean;
	hospitalized: boolean;
	incident_outcome: string;
	days_away_from_work: number;
	job_transfer_days: number;
	date_of_death: string;
	created_at: string;
	updated_at: string;
	created_by: string;
	signature: string;
	project: {
		id: number;
		project_name: string;
	};
	peoples: Person[];
}
