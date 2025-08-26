export interface EntityMaterialCategoryInterface {
	id: number;
	material_category_id: number;
	material_category_name: string;
	entity_id: number;
	created_at: string;
	updated_at: string;
}

export interface VendorInterface {
	id: number;
	email: string;
	name: string;
	phone: string;
	address: string;
	city: string | null;
	country_state: string | null;
	zip: string | null;
	website: string;
	industry_type: string;
	dynamic_values: string | null;
	deleted_at: string | null;
	created_at: string;
	updated_at: string;
	created_by: number;
	entity_material_categories: EntityMaterialCategoryInterface[];
}
