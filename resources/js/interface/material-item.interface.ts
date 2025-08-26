export interface MaterialMasterResponseInterface {
	status: boolean;
	data: MaterialMasterItemInterface[];
}

export interface MaterialMasterItemInterface {
	id: number;
	item_code: string | null;
	main_category_id: number | null;
	sub_category_id: number | null;
	main_category_name: string | null;
	sub_category_name: string | null;
	item_type: string | null;
	name: string | null;
	brand_id: string | null;
	brand_name: string | null;
	model: string | null;
	uom_id: string | null;
	uom: string | null;
	description: string | null;
	inventory_account_id: string | null;
	opening_stock_qty: number | null;
	unit_price: number | null;
	currency_id: string | null;
	dimension_length: number | null;
	dimension_width: number | null;
	dimension_height: number | null;
	dimension_unit: string | null;
	weight: number | null;
	weight_unit: string | null;
	color: string | null;
	size: number | null;
	size_unit: string | null;
	packaging_details: string | null;
	specification_desc: string | null;
	country: string | null;
	storage_details: string | null;
	created_by: number | null;
	updated_by: number | null;
	created_at: Date;
	updated_at: Date;
}
