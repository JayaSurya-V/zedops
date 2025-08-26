export const handleBack = () => {
	window.history.back();
};

export const formatFileSize = (size: number) => {
	if (size < 1024) return `${size} bytes`;
	if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;
	if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(2)} MB`;
	return `${(size / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

export const MaterialRequest = [
	{
		section: 'Items',
		isDynamic: true,
		fields: [
			{
				id: 109035,
				name: 'item',
				fieldType: 'dropdown',
				value: '',
				enabled: true,
				required: false,
				showInForm: true,
				disabled: false,
				dropdownSelectedOptions: 'materials',
			},
			{
				id: 256971,
				name: 'Quantity',
				fieldType: 'number',
				value: '',
				enabled: true,
				required: false,
				showInForm: true,
				disabled: false,
				dropdownSelectedOptions: 'custom',
			},
			{
				id: 756602,
				name: 'Description',
				fieldType: 'text',
				value: '',
				enabled: true,
				required: false,
				showInForm: true,
				disabled: false,
				dropdownSelectedOptions: 'custom',
			},
			{
				id: 985132,
				name: 'Unit ',
				fieldType: 'dropdown',
				value: '',
				enabled: true,
				required: false,
				showInForm: true,
				disabled: false,
				dropdownSelectedOptions: 'unit_of_measurement',
			},
		],
	},
];
export const REQUEST_TYPE_TEMPLATE_LIST = [
	{
		id: 1,
		slug: 'purchase-request',
		name: 'Material Request Template',
		numberPrefix: 'MR',
		dynamic_section_fields: MaterialRequest,
	},
	// { id: 2, name: 'Notice of Delay', numberPrefix: 'ND', dynamic_section_fields: [] },
];

export const RESPONSE_TYPE = [
	{ id: 1, name: 'Pass / Fail', value: 'pass-fail', options: ['Pass', 'Fail'] },
	{
		id: 2,
		name: 'Conforming / Non-Conforming',
		value: 'conforming-non-conforming',
		options: ['Conforming', 'Non-Conforming'],
	},
	{ id: 3, name: 'Safe / At Risk', value: 'safe-at-risk', options: ['Safe', 'At Risk'] },
	{ id: 4, name: 'True / False', value: 'true-false', options: ['True', 'False'] },
	{ id: 5, name: 'Yes / No', value: 'yes-no', options: ['Yes', 'No'] },
	{ id: 6, name: 'Date', value: 'date' },
	{ id: 7, name: 'Number', value: 'number' },
	{ id: 8, name: 'Text', value: 'text' },
];

export const getInitials = (name: string) => {
	return name
		.split(' ')
		.map(n => n[0])
		.join('')
		.toUpperCase();
};
