import { z } from 'zod';

export const incidentFormSchema = z.object({
	project_id: z.union([z.string(), z.number()]).refine(val => !!val, 'Project is required'),
	incident_name: z.string().min(1, 'Incident name is required').max(255, 'Incident name is too long'),
	status: z.string().min(1, 'Status is required'),
	recordable: z.union([z.number(), z.boolean()]),
	incident_date: z.union([z.string(), z.date()]).refine(val => !!val, 'Incident date is required'),
	incident_time: z.string().min(1, 'Incident time is required'),
	incident_location: z.string().min(1, 'Incident location is required'),
	illness_injury_type: z.string().min(1, 'Illness/Injury type is required'),
	date_of_hire: z.union([z.string(), z.date()]).refine(val => !!val, 'Date of hire is required'),
	injury_description: z.string().optional(),
	activity_prior: z.string().optional(),
	incident_recount: z.string().optional(),
	body_effect: z.string().optional(),
	harm_source: z.string().optional(),
	incident_outcome: z.string().min(1, 'Incident outcome is required'),
	days_away_from_work: z
		.union([z.string(), z.number()])
		.refine(val => !isNaN(Number(val)), 'Days away from work must be a number'),
	job_transfer_days: z
		.union([z.string(), z.number()])
		.refine(val => !isNaN(Number(val)), 'Job transfer days must be a number'),
	date_of_death: z.union([z.string(), z.date()]).optional(),
});

export type IncidentFormData = z.infer<typeof incidentFormSchema>;
