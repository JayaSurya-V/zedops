export interface SubCategory {
	id: number;
	title: string;
	description: string;
	materialCount: number;
}

export interface MainCategory {
	id: number;
	title: string;
	description: string;
	prefix: string;
	serial: number;
	subCategoriesCount: number;
	subCategories: SubCategory[];
}

export interface MaterialCategoriesData {
	mainCategories: MainCategory[];
}

export const MATERIAL_CATEGORIES: MaterialCategoriesData = {
	mainCategories: [
		{
			id: 1,
			title: "Cement & Concrete",
			description: "All types of cement and concrete mixes",
			prefix: "C",
			serial: 1,
			subCategoriesCount: 3,
			subCategories: [
				{
					id: 101,
					title: "Portland Cement",
					description: "General construction cement",
					materialCount: 12,
				},
				{
					id: 102,
					title: "Ready-Mix Concrete",
					description: "Pre-mixed concrete for fast jobs",
					materialCount: 7,
				},
				{
					id: 103,
					title: "Mortar Mix",
					description: "For bricklaying and plastering",
					materialCount: 5,
				},
			],
		},
		{
			id: 2,
			title: "Steel & Metals",
			description: "Structural and reinforcement steel, metal products",
			prefix: "S",
			serial: 2,
			subCategoriesCount: 2,
			subCategories: [
				{
					id: 201,
					title: "TMT Bars",
					description: "Thermo-Mechanically Treated bars for reinforcement",
					materialCount: 9,
				},
				{
					id: 202,
					title: "Steel Sheets",
					description: "Sheet metals for fabrication",
					materialCount: 4,
				},
			],
		},
		{
			id: 3,
			title: "Electrical",
			description: "All electrical wiring and accessories",
			prefix: "E",
			serial: 3,
			subCategoriesCount: 2,
			subCategories: [
				{
					id: 301,
					title: "Cables & Wires",
					description: "Wiring for residential and commercial buildings",
					materialCount: 18,
				},
				{
					id: 302,
					title: "Switches & Sockets",
					description: "Electrical switches, sockets, and boards",
					materialCount: 8,
				},
			],
		},
	],
};
