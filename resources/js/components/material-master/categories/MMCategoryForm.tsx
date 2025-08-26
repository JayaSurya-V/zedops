import React, { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

interface CategoryFormProps {
	formData: {
		title: string;
		description: string;
		prefix: string;
		serial: number | string;
	};
	onChange: (field: string, value: string | number) => void;
	onSubmit: () => void;
	isLoading?: boolean;
}

export const MMCategoryForm: React.FC<CategoryFormProps> = ({ formData, onChange, onSubmit, isLoading }) => {
	const [errors, setErrors] = useState<{
		title?: string;
		description?: string;
		prefix?: string;
		serial?: string;
	}>({});

	const validate = () => {
		const newErrors: typeof errors = {};
		if (!formData.title?.toString().trim()) newErrors.title = 'Category title is required';
		if (!formData.description?.toString().trim()) newErrors.description = 'Description is required';
		if (!formData.prefix?.toString().trim()) newErrors.prefix = 'Prefix is required';
		if (!formData.serial?.toString().trim()) newErrors.serial = 'Serial number is required';
		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleFieldChange = (field: string, value: string | number) => {
		onChange(field, value);
		if (errors[field as keyof typeof errors]) {
			setErrors(prev => ({ ...prev, [field]: undefined }));
		}
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (validate()) {
			onSubmit();
		}
	};

	return (
		<form onSubmit={handleSubmit} autoComplete='off'>
			<div className='mx-4 mt-4 rounded-lg bg-white shadow'>
				<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='categoryTitle'>
							Category Title <strong className={'text-destructive'}>*</strong>
						</Label>
						<Input
							id='categoryTitle'
							value={formData.title}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-400'
							onChange={e => handleFieldChange('title', e.target.value)}
							placeholder='Cement and Concrete'
						/>
						{errors.title && <div className='ml-1 mt-1 text-xs text-destructive'>{errors.title}</div>}
					</div>

					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='categoryDescription'>
							Category Description <strong className={'text-destructive'}>*</strong>
						</Label>
						<AppTextAreaField
							label=''
							id='categoryDescription'
							value={formData.description}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-400'
							placeholder='All types of cement and concrete mixes'
							onChange={e => handleFieldChange('description', e.target.value)}
							aria-label='text'
						/>
						{errors.description && (
							<div className='ml-1 mt-1 text-xs text-destructive'>{errors.description}</div>
						)}
					</div>

					<div>
						<Label className='ml-1' htmlFor='prefix'>
							Prefix <strong className={'text-destructive'}>*</strong>
						</Label>
						<Input
							id='prefix'
							value={formData.prefix}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-400'
							onChange={e => handleFieldChange('prefix', e.target.value)}
							placeholder='Ex: CC'
							maxLength={2}
						/>
						{errors.prefix && <div className='ml-1 mt-1 text-xs text-destructive'>{errors.prefix}</div>}
					</div>

					<div>
						<Label className='ml-1' htmlFor='serial'>
							Starting Serial Number <strong className={'text-destructive'}>*</strong>
						</Label>
						<Input
							id='serial'
							type='number'
							value={formData.serial}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-400'
							onChange={e => handleFieldChange('serial', e.target.value)}
							placeholder='Ex: 10001'
							min={1}
						/>
						{errors.serial && <div className='ml-1 mt-1 text-xs text-destructive'>{errors.serial}</div>}
					</div>
				</div>
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button type='submit' variant='default' className='w-full capitalize' disabled={isLoading}>
					{isLoading ? 'Saving...' : 'Save'}
				</Button>
			</div>
		</form>
	);
};
