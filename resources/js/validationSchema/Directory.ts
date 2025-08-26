import { z } from 'zod';

const phoneRegex = /^\+[1-9]\d{0,2}([-.\s]?\d+)*$/;

export const employeeSchema = z.object({
	emp_id: z.string({ required_error: "Employee ID is required" }).min(1, "Employee ID cannot be empty"),
	first_name: z
		.string()
		.min(2, 'First name must be at least 2 characters')
		.max(50, 'First name must not exceed 50 characters'),
	last_name: z
		.string()
		.min(2, 'Last name must be at least 2 characters')
		.max(50, 'Last name must not exceed 50 characters'),
	email: z.string().email('Invalid email format'),
	phone: z.string().regex(phoneRegex, 'Enter valid phone number eg: +1 415-555-2671 or +4882939238'),
	job_title: z.string().optional(),
	classification: z.string().optional(),
	emergency_contact_name: z.string().min(2, 'Emergency contact name must be at least 2 characters'),
	emergency_contact_relationship: z.string().min(2, 'Emergency contact relationship must be at least 2 characters'),
	emergency_contact_phone: z
		.string()
		.regex(phoneRegex, 'Enter valid contact number eg: +1 415-555-2671 or +4882939238'),
});

export const contractorVendorSchema = z.object({
	name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must not exceed 100 characters'),
	email: z.string().email('Invalid email format'),
	phone: z.string().regex(phoneRegex, 'Enter valid phone number eg: +1 415-555-2671 or +4882939238'),
	address: z.string().optional(),
	industry_type: z.string().optional(),
	website: z.string().optional(),
});

export const customerSchema = z.object({
	name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must not exceed 100 characters'),
	email: z.string().email('Invalid email format'),
	phone: z.string().regex(phoneRegex, 'Enter valid phone number eg: +1 415-555-2671 or +4882939238'),
	address_line1: z.string().optional(),
	address_line2: z.string().optional(),
	city: z.string().optional(),
	state: z.string().optional(),
	postal_code: z.string().optional(),
	country: z.string().optional(),
});
