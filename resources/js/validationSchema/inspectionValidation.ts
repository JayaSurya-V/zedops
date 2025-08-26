import { z } from 'zod';

export const inspectionFormSchema = z.object({
	project_id: z.string().min(1, 'Project is required'),
	inspection_type: z.string().min(1, 'Inspection type is required'),
	agency: z.string().min(1, 'Agency is required'),
	status: z.string().min(1, 'Status is required'),
	date: z.string().min(1, 'Date is required'),
	time: z.string().min(1, 'Time is required'),
	corrections_needed: z.string().optional(),
	notes: z.string().optional(),
});

export type InspectionFormData = z.infer<typeof inspectionFormSchema>;
