export interface Customer {
	id: number;
	name: string;
	phone?: string;
	email?: string;
	address_line1?: string;
	address_line2?: string;
	city?: string;
	state?: string;
	postal_code?: string;
	country?: string | null;
	created_at?: string;
	updated_at?: string;
}

export interface ProjectLocation {
	id: number;
	project_id: number;
	streetAddress1: string;
	streetAddress2: string;
	city: string;
	state: string;
	postal_code: string;
	created_at: string;
	updated_at: string;
}

interface UserRole {
	id: number;
	name: string;
	pivot: {
		model_type: string;
		model_id: number;
		role_id: number;
	};
	permissions: Permission[];
}

export interface User {
	id: number;
	name: string;
	email: string;
	email_verified_at: string | null;
	created_at: string;
	updated_at: string;
	two_factor_secret: string | null;
	two_factor_recovery_codes: string | null;
	two_factor_confirmed_at: string | null;
	employee_id: number | null;
	onboarded: boolean;
	company_id: number;
	employment_type: string | null;
	permissions: any[]; // Using any[] as it appears to be an empty array in the sample
	roles: UserRole[];
	company?: Company;
	phone?: string; // Added for compatibility with the Person interface
}
// Extend the imported User interface with the properties we need
export interface ExtendedUser extends User {
	company?: Company;
	employment_type: string | null;
	pivot?: {
		project_id: number;
		user_id: number;
	};
}
// Interface for a contractor
interface Contractor {
	id: number;
	name: string;
	employees: Person[];
}

// Interface for a vendor
interface Vendor {
	id: number;
	name: string;
	employees: Person[];
}

export interface FileProject {
	id: number;
	name: string;
	path: string;
	mime: string;
	size: number;
	created_at: string;
	updated_at: string;
	created_by: number;
}

export interface DocumentProjectFolder {
	id: number;
	file_id: number;
	file?: FileProject;
}

export interface ProjectSurvey {
	id: number;
	project_id: number;
	dynamic_forms_id: number;
	name: string | null;
	due_date: string | null;
	status: string;
	created_at: string;
	updated_at: string;
	created_by: number;
	updated_by: number | null;
	project: Project;
}

export interface Project {
	id: number;
	project_id: string;
	project_name: string;
	status: string;
	customer_id: number;
	type: string;
	start_date: string | null;
	end_date: string | null;
	estimation: number | string | null;
	time_zone: string | null;
	created_by: number;
	updated_by: number;
	created_at: string;
	updated_at: string;
	customer: Customer;
	project_location?: ProjectLocation;
	users?: User[];

	// Additional fields used in ProjectListView
	progress?: number;
	pm?: string;

	document_project_folder?: DocumentProjectFolder;
}

// This interface is used for table headers
export interface ProjectKeys {
	project_id: string;
	project_name: string;
	progress: number;
	estimation: number | string | null;
	pm: string;
	customer: Customer;
	type: string;
	status: string;
	actions: any;
}

export interface PermissionPivot {
	role_id: number;
	permission_id: number;
}

export interface Permission {
	id: number;
	name: string;
	guard_name: string;
	created_at: string;
	updated_at: string;
	permission_group_id: number;
	pivot: PermissionPivot;
}

export interface Role {
	id: number;
	name: string;
	guard_name: string;
	created_at: string;
	updated_at: string;
	status: string;
	note: string | null;
	is_primary: boolean;
	can_delete: boolean;
	permissions: Permission[];
}

export interface Person {
	id: number;
	name: string;
	email: string;
	phone?: string;
	company?: string;
	projectRole?: string;
}

export interface GroupedUsers {
	[companyName: string]: User[];
}

interface Company {
	id: number;
	name: string;
	email: string;
	phone?: string;
	subscription_status?: string;
	plan_id?: number;
	address?: string;
	website?: string;
	industry_type?: string;
	created_at?: string;
	updated_at?: string;
}

export interface weatherDetails {
	id: number | string;
	daily_log_id: number | string;
	temperature: string;
	conditions: string;
	weather_notes: string;
	created_at?: string;
	updated_at?: string;
}

// Define the DailyLog type
export interface DailyLog {
	id: number | string;
	project_id: number;
	supervisor_id: number;
	arrival_date: string;
	arrival_time: string;
	departure_time: string | null;
	task_performed: string | null;
	status: string;
	approved_by: number | null;
	approved_at: string | null;
	submitted_at: string | null;
	peoples: Person[];
	created_at: string;
	updated_at: string;
	created_by: number;
	updated_by: number;
	supervisor?: {
		id: number;
		name: string;
	};
	project?: {
		id: number;
		project_name: string;
	};
	creator?: {
		id: number | string;
		name: string;
	};
	daily_log_condition?: DailyLogCondition;
	timeCards: TimeCard[];
	deliveredMaterial: DeliveredMaterial;
}

export interface DeliveredMaterial {
	id: number;
	daily_log_id: number;
	project_id: number;
	material_id: number;
	delivered_by: string | null;
	time: string | null;
	quantity_delivered: number | null;
	quantity_back_order: number | null;
	quantity_used: number | null;
	notes: string | null;
	created_at: string;
	updated_at: string;
	unit_id: number | null;
	material: {
		id: number;
		name: string;
	};
	unit?: {
		id: number;
		abbreviation: string;
	};
	delivered_material_item: any[];
}

export interface delayDetails {
	id: number | string;
	daily_log_id: number | string;
	weather_delay: boolean;
	schedule_delay: boolean;
	weather_delay_notes: string;
	schedule_delay_notes: string;
	created_at?: string;
	updated_at?: string;
}

export interface DailyLogCondition {
	id: number | string;
	daily_log_id: number | string;
	weather_delay: boolean;
	schedule_delay: boolean;
	weather_delay_notes: string;
	schedule_delay_notes: string;
	temperature: string;
	conditions: string;
	weather_notes: string;
	site_condition: string;
	site_condition_notes: string;
	site_name: string;
	employee_work_notes: string;
	visitor_status: boolean;
	visitor_notes: string;
	other_notes: string;
	users_id: number;
	created_at?: string;
	updated_at?: string;
}

export interface NotesCard {
	employee_work_notes?: string;
	visitor_status?: boolean;
	visitor_notes?: string;
	other_notes?: string;
}

export interface TimeCard {
	id: number | string;
	project_id: number;
	check_in: string;
	check_out: string | null;
	total_working_hours: number | null;
	cost_code: string;
	task_notes: string | null;
	is_injury: number;
	status: string;
	paused_duration: number;
	last_paused_at: string | null;
	created_by: number;
	updated_by: number;
	created_at: string;
	updated_at: string;
	project?: {
		id: number;
		project_name: string;
	};
	creator?: {
		id: number;
		name: string;
	};
}

export interface DeliveredMaterialItem {
	id: number;
	delivered_material_id: number;
	material_id: number;
	unit_id: number;
	quantity: number;
	created_at: string;
	updated_at: string;
	material: { id: number; name: string };
	unit: { id: number; name: string; abbreviation: string };
}

export interface Material {
	id: number;
	name: string;
	quantity_delivered?: number | undefined;
	quantity_used?: number | null;
	delivered_by?: string;
	time?: string;
	notes?: string;
	material?: {
		id: number;
		name: string;
	};
	unit?: {
		id: number;
		abbreviation: string;
		name: string;
	};
	delivered_material_item?: DeliveredMaterialItem[];
}

export interface selectedMaterial {
	material_name: string;
	material_id: number | null;
	quantity_used: number;
	notes: string;
	uom: string;
	unit_id?: number | null;
}

export interface MaterialItemsUsed {
	id: number;
	daily_log_id: number;
	project_id: number;
	material_id: number;
	material_name: string;
	unit_id: number;
	quantity_used?: number | null;
	quantity_delivered?: number;
	notes: string;
	created_at: string;
	updated_at: string;
	total_quantity_used?: number;
	material: {
		id: number;
		name: string;
	};
	unit: {
		id: number;
		abbreviation: string;
		name: string;
	};
}

interface Equipment {
	id: number;
	name: string;
}

export interface EquipmentDelivered {
	id: number;
	daily_log_id: number;
	project_id: number;
	equipment_id: number;
	delivered_by: string | null;
	time: string | null;
	return_status: string | null;
	show_until_returned: boolean | null;
	notes: string | null;
	ownership_status: string | null;
	created_at: string;
	updated_at: string;
	equipments: Equipment;
}

export interface Issue {
	id: number;
	daily_log_id: number;
	project_id: number;
	category: string;
	type: string;
	description: string;
	time: string;
	teamMembers: { id: number; first_name: string; last_name: string }[];
	attachments: string;
	created_at: string;
	updated_at: string;
}

export interface SurveyQuestion {
	id: number;
	survey_id: number;
	question: string;
	answer: string;
	description: string;
	attachments: {
		file_path: string;
		file_name: string;
		mime: string;
		size: number;
		created_at: string;
		updated_at: string;
	};
	created_at: string;
	updated_at: string;
}

export interface Survey {
	id: number;
	daily_log_id: number;
	project_id: number;
	created_at: string;
	updated_at: string;
	questions: SurveyQuestion[];
}

export interface Unit {
	id: number;
	name: string;
	abbreviation: string;
	created_at: string;
	updated_at: string;
}
