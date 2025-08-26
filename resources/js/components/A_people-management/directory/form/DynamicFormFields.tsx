import React from 'react';
import { AppInputField } from '@/components/A_shared/AppInputField';
import { Input } from '@headlessui/react';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FormField {
	name: string;
	label: string;
	type: 'radio' | 'dropdown' | 'checkbox' | 'date' | 'datetime' | 'text';
	required?: boolean;
	placeholder?: string;
	description?: string;
	options?: string[];
	value?: any;
}

interface DynamicFormFieldsProps {
	formFields: FormField[];
	formData: Record<string, any>;
	handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}

const DynamicFormFields: React.FC<DynamicFormFieldsProps> = ({ formFields, formData, handleChange }) => {
	const handleDynamicFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>, index: number) => {
		const { name, value, type } = e.target;
		const fieldValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;

		// Find the corresponding field definition
		const fieldDef = formFields[index];

		if (fieldDef) {
			const dynamicField = {
				name: name,
				label: fieldDef.label,
				type: fieldDef.type,
				required: fieldDef.required,
				description: fieldDef.description,
				placeholder: fieldDef.placeholder,
				options: fieldDef.options,
				value: fieldValue,
			};
			let updatedDynamicFields = [];
			try {
				if (formData?.dynamic_values && formData?.dynamic_values?.trim() !== '') {
					updatedDynamicFields = JSON.parse(formData?.dynamic_values);
				}
			} catch (error) {
				console.error('Error parsing dynamic_values:', error);
			}

			if (!Array.isArray(updatedDynamicFields)) {
				updatedDynamicFields = [];
			}

			const existingFieldIndex = updatedDynamicFields.findIndex((field: any) => field.name === name);

			if (existingFieldIndex >= 0) {
				updatedDynamicFields[existingFieldIndex].value = fieldValue;
			} else {
				updatedDynamicFields.push(dynamicField);
			}

			const syntheticEvent = {
				target: {
					name: 'dynamic_values',
					value: JSON.stringify(updatedDynamicFields),
					type: 'array',
				},
			} as React.ChangeEvent<HTMLInputElement | HTMLSelectElement>;

			handleChange(syntheticEvent);
		}
	};

	const handleDropdownChange = (name: string, value: string, index: number) => {
		const event = {
			target: {
				name: name,
				value: value,
				type: 'select',
			},
		} as React.ChangeEvent<HTMLInputElement | HTMLSelectElement>;
		handleDynamicFieldChange(event, index);
	};

	return (
		<div className='grid grid-cols-2 gap-x-8 gap-y-8'>
			{formFields.map((field: FormField, index: number) => (
				<div className='col-span-1 space-y-5' key={index}>
					<div className='block text-xs font-medium text-gray-700'>
						{field.label}
						{field.required && <span className='text-destructive'>*</span>}
					</div>
					{field.type === 'radio' && (
						<div className='grid grid-cols-2 gap-2'>
							{field.options?.map((option: string, i: number) => (
								<div key={i} className='flex items-center gap-2'>
									<Input
										type='radio'
										id={`${field.name}-${i}`}
										name={field.name}
										value={option}
										defaultChecked={field.value === option}
										onChange={e => handleDynamicFieldChange(e, index)}
										required={field.required}
										className='h-4 w-4 border-gray-300 text-primary focus:ring-primary'
									/>
									<label htmlFor={`${field.name}-${i}`} className='text-sm text-gray-700'>
										{option}
									</label>
								</div>
							))}
							{field.placeholder && <p className='text-sm text-gray-500'>{field.placeholder}</p>}
						</div>
					)}
					{field.type === 'dropdown' && (
						<>
							<Select
								name={field.name}
								value={field.value}
								onValueChange={value => handleDropdownChange(field.name, value, index)}
							>
								<SelectTrigger>
									<SelectValue placeholder='Select' />
								</SelectTrigger>
								<SelectContent>
									{field.options?.map((option: string, i: number) => (
										<SelectItem key={i} value={option}>
											{option}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</>
					)}
					{field.type === 'checkbox' && (
						<div key={index} className='flex items-center gap-2'>
							<Input
								type='checkbox'
								id={`${field.name}-${index}`}
								name={field.name}
								value={field.value}
								checked={field.value}
								onChange={e => handleDynamicFieldChange(e, index)}
								required={field.required}
								className='h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary'
							/>
							<label htmlFor={`${field.name}-${index}`} className='text-sm text-gray-700'>
								{field.label}
							</label>
						</div>
					)}
					{field.type === 'date' && (
						<Input
							type='date'
							id={field.name}
							name={field.name}
							value={field.value}
							onChange={e => handleDynamicFieldChange(e, index)}
							required={field.required}
							className='block w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:border-gray-300 focus:ring-0'
						/>
					)}
					{field.type === 'datetime' && (
						<Input
							type='datetime-local'
							id={field.name}
							name={field.name}
							value={field.value}
							onChange={e => handleDynamicFieldChange(e, index)}
							required={field.required}
							className='block w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:border-gray-300 focus:ring-0'
						/>
					)}
					{['text', 'textarea', 'number', 'email', 'password'].includes(field?.type) && (
						<div key={index}>
							<AppInputField
								id={field.name}
								name={field.name}
								type={field.type}
								placeholder={field.placeholder}
								value={field.value}
								onChange={e => handleDynamicFieldChange(e, index)}
								required={field.required}
								className='focus:none -mt-4 block w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:border-gray-300 focus:ring-0'
							/>
						</div>
					)}
				</div>
			))}
		</div>
	);
};

export default DynamicFormFields;
