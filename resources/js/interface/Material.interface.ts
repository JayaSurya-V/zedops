export interface Material {
	id: number;
	name: string;
	unit_of_measurement_id?: string;
	description?: string;
	active?: boolean;
	created_at?: string;
	updated_at?: string;
	material_categories?: MaterialCategory[];
}

export interface MaterialCategory {
	id: number;
	name: string;
	code: string;
	created_at?: string;
	updated_at?: string;
}

export interface UOM {
	id: number;
	name: string;
	abbreviation: string;
	created_at?: string;
	updated_at?: string;
}
