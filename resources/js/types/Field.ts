export interface Field {
	label: string;
	description: string;
	placeholder: string;
	className: string;
	name: string;
	type:
		| ''
		| 'text'
		| 'email'
		| 'file'
		| 'number'
		| 'textarea'
		| 'checkbox'
		| 'radio'
		| 'dropdown'
		| 'date'
		| 'datetime'; // Added new types

	value?: string; // Added to store the current value of the field
	datetime?: string; // Added to store selected date-time value
	min?: string;
	max?: string;
	required: boolean;
	disabled: boolean;

	options?: string[]; // Used for dropdown and radio buttons
	fromTime?: string; // ✅ Added fromTime
	toTime?: string; // ✅ Added toTime
}
