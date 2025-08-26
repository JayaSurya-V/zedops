import React, { useState, useEffect } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from 'recharts';

const fieldTypes = [
	{ id: 1, name: 'Text', value: 'text' },
	{ id: 2, name: 'Number', value: 'number' },
	{ id: 3, name: 'Date', value: 'date' },
	{ id: 4, name: 'File', value: 'file' },
	{ id: 5, name: 'Dropdown', value: 'dropdown' },
	{ id: 6, name: 'Boolean (Yes / No)', value: 'boolean' },
];

// Field data structure
export type FieldsetItem = {
	id: number;
	name: string;
	fieldType: string;
	value: string | string[];
	enabled: boolean;
	required: boolean;
	showInForm: boolean;
	disabled?: boolean;
	dropdownOptions?: string[];
	dropdownSelectedOptions?: string;
};

type AddEditCustomFieldDialogProps = {
	isAdd?: boolean;
	initialData?: {
		id: number;
		fieldName: string;
		fieldType: string;
		dropdownOptions?: string[];
		dropdownSelectedOptions?: string;
	};
	onAddField?: (field: FieldsetItem) => void;
	onEditField?: (field: FieldsetItem, section: string) => void;
	section?: string;
};

export default function AddEditCustomFieldDialog({
	isAdd = true,
	initialData,
	onAddField,
	onEditField,
	section,
}: AddEditCustomFieldDialogProps) {
	const [open, setOpen] = useState(false);
	const [fieldName, setFieldName] = useState('');
	const [fieldType, setFieldType] = useState('');
	const [dropdownOptions, setDropdownOptions] = useState('');
	const [selectedOption, setSelectedOption] = useState('custom');

	useEffect(() => {
		if (open) {
			if (!isAdd && initialData) {
				setFieldName(initialData.fieldName || '');
				setFieldType(initialData.fieldType || '');
				setDropdownOptions(initialData.dropdownOptions?.join(', ') || '');
				setSelectedOption(initialData.dropdownSelectedOptions || 'custom');
			} else {
				setFieldName('');
				setFieldType('');
				setDropdownOptions('');
			}
		}
	}, [open, isAdd, initialData]);

	const handleSave = () => {
		if (!fieldName || !fieldType) {
			alert('Please fill in all required fields.');
			return;
		}

		const fieldId = initialData?.id || Math.floor(Math.random() * 1000000);
		const dropdownOptionsList =
			fieldType === 'dropdown' && selectedOption === 'custom'
				? dropdownOptions.split(',').map(opt => opt.trim())
				: undefined;
		const newField: FieldsetItem = {
			id: fieldId,
			name: fieldName,
			fieldType,
			value: '',
			enabled: true,
			required: false,
			showInForm: true,
			disabled: false,
			dropdownOptions: dropdownOptionsList,
			dropdownSelectedOptions: selectedOption,
		};

		if (isAdd && onAddField) {
			onAddField(newField);
		} else if (!isAdd && onEditField && section) {
			onEditField(newField, section); // ✅ Pass section here
		}

		setOpen(false);
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				{isAdd ? (
					<Button variant='outline' className='w-2.5/3 bg-white'>
						<Plus />
						Add Field
					</Button>
				) : (
					<Button variant='link' size='icon' className='border bg-white text-gray-500 hover:bg-gray-50'>
						<Pencil size={16} />
					</Button>
				)}
			</DialogTrigger>

			<DialogContent className='sm:max-w-[400px]'>
				<DialogHeader>
					<DialogTitle>{isAdd ? 'Add New' : 'Edit'} Custom Field</DialogTitle>
				</DialogHeader>

				<div className='grid gap-4 py-4'>
					<div className='text-sm'>
						{isAdd ? 'Create a new custom ' : 'Edit the existing '} field for this request type.
					</div>

					<div className='mb-6 mt-4 grid gap-5'>
						<div>
							<div className='pb-2 text-sm font-semibold'>
								Field Name <strong className='text-destructive'>*</strong>
							</div>
							<Input
								type='text'
								placeholder='Enter field name'
								value={fieldName}
								onChange={e => setFieldName(e.target.value)}
							/>
						</div>

						<div>
							<div className='pb-2 text-sm font-semibold'>
								Field Type <strong className='text-destructive'>*</strong>
							</div>
							<Select value={fieldType} onValueChange={setFieldType}>
								<SelectTrigger>
									<SelectValue placeholder='Select field type' />
								</SelectTrigger>
								<SelectContent>
									{fieldTypes.map(type => (
										<SelectItem key={type.id} value={type.value}>
											{type.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						{fieldType === 'dropdown' && (
							<div className='mt-4 space-y-4'>
								<div className='space-y-2'>
									<div className='text-sm font-semibold'>Options</div>
									<RadioGroup value={selectedOption} onValueChange={setSelectedOption}>
										<div className='flex items-center space-x-2'>
											<RadioGroupItem value='custom' id='custom' />
											<label htmlFor='custom' className='text-sm'>
												Custom Options
											</label>
										</div>
										<div className='flex items-center space-x-2'>
											<RadioGroupItem value='list_of_users' id='list_of_users' />
											<label htmlFor='list_of_users' className='text-sm'>
												List of Users in the Company
											</label>
										</div>
										<div className='flex items-center space-x-2'>
											<RadioGroupItem value='materials' id='materials' />
											<label htmlFor='materials' className='text-sm'>
												Materials
											</label>
										</div>
										<div className='flex items-center space-x-2'>
											<RadioGroupItem value='unit_of_measurement' id='unit_of_measurement' />
											<label htmlFor='unit_of_measurement' className='text-sm'>
												Unit of Measurements
											</label>
										</div>
									</RadioGroup>
								</div>

								{selectedOption === 'custom' && (
									<div>
										<div className='pb-2 text-sm font-semibold'>
											Dropdown Options (Comma Separated)
										</div>
										<textarea
											className='w-full rounded border p-2 text-sm'
											placeholder='Option 1, Option 2, Option 3'
											value={dropdownOptions}
											onChange={e => setDropdownOptions(e.target.value)}
										/>
									</div>
								)}
								{selectedOption === 'list_of_users' && (
									<div className='text-sm text-muted-foreground'>
										Preview: List of users in the company will be shown to the user.
									</div>
								)}
								{selectedOption === 'materials' && (
									<div className='text-sm text-muted-foreground'>Preview: List of materials.</div>
								)}
								{selectedOption === 'unit_of_measurement' && (
									<div className='text-sm text-muted-foreground'>
										Preview: List of unit of measurements.
									</div>
								)}
							</div>
						)}

						{fieldType === 'boolean' && (
							<div className='text-sm text-muted-foreground'>
								Preview: <strong>Yes / No</strong> options will be shown to the user.
							</div>
						)}
					</div>
				</div>

				<DialogFooter>
					<DialogClose asChild>
						<Button variant='ghost' type='button'>
							Cancel
						</Button>
					</DialogClose>
					<Button type='button' onClick={handleSave}>
						{isAdd ? 'Add' : 'Edit'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
