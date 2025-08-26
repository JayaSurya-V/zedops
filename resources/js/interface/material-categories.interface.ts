export interface MaterialCategory {
	id: number;
	parent_id: number | null;
	name: string;
	description: string;
	code_prefix?: string | null;
	starting_serial_no?: number | null;
	created_at: string;
	updated_at: string;
	is_main_category: boolean;
	created_by: number | null;
	updated_by: number | null;
	subCategories: [{
		id: number;
		parent_id: number | null;
		name: string;
		description: string;
		created_at: string;
		updated_at: string;
		is_main_category: boolean;
		created_by: number | null;
		updated_by: number | null;
	}];
}

export interface SubCategory {
	id: number;
	parent_id: number;
	name: string;
	description: string;
	created_at: string;
	updated_at: string;
	created_by: string;
	updated_by: string;
}

export interface MainCategory {
	id: number;
	parent_id: number | null;
	name: string;
	description: string;
	code_prefix?: string | null;
	starting_serial_no?: number | null;
	created_at: string;
	updated_at: string;
	is_main_category: boolean;
	created_by: number | null;
	updated_by: number | null;
	sub_categories: SubCategory[];
}

export interface MaterialCategory {
	data: MainCategory[];
}
