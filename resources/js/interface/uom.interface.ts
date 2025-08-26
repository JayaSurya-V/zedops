interface UOMInterface {
	id: number;
	name: string;
	abbreviation: string;
	created_at: string;
	updated_at: string;
}

interface UOMResponseInterface {
	status: boolean;
	uom: UOMInterface[];
}
