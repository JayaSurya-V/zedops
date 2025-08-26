import React, { useState, useEffect } from 'react';
import { AppInputField } from '@/components/A_shared/AppInputField';
import axios from 'axios';
import DynamicFormFields from './DynamicFormFields';
import { customerSchema } from '@/validationSchema/Directory';
import { z } from 'zod';
import { Loader } from '@/components/A_shared/loader';

interface CustomerFormFieldsProps {
	formData: any;
	handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
	currentPath: string;
	setIsFormValid?: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}

export default function CustomerFormFields({
	formData,
	handleChange,
	currentPath,
	setIsFormValid,
}: CustomerFormFieldsProps) {
	const [formFields, setFormFields] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const getDynamicData = async (currentPath: any) => {
		setIsLoading(true);
		try {
			const res = await axios.get(`/dynamic-forms/${currentPath}_form`);
			if (currentPath === 'clients') {
				setFormFields(res.data.form_fields ? JSON.parse(res.data.form_fields) : []);
			}
		} catch (error) {
			console.error('Failed to fetch dynamic form data:', error);
		} finally {
			setIsLoading(false);
		}
	};
	useEffect(() => {
		getDynamicData(currentPath);
	}, [currentPath]);

	const validateForm = () => {
		try {
			customerSchema.parse(formData);
			setIsFormValid && setIsFormValid(prev => ({ ...prev, [currentPath]: true }));
			return true;
		} catch (error) {
			if (error instanceof z.ZodError) {
				setIsFormValid && setIsFormValid(prev => ({ ...prev, [currentPath]: false }));
			}
			return false;
		}
	};

	const validateField = (name: string, value: string) => {
		try {
			const fieldSchema = customerSchema.shape[name as keyof typeof customerSchema.shape];
			if (fieldSchema) {
				fieldSchema.parse(value);
				setErrors(prev => ({ ...prev, [name]: '' }));
				// After successful field validation, validate entire form
				validateForm();
			}
		} catch (error) {
			if (error instanceof z.ZodError) {
				setErrors(prev => ({ ...prev, [name]: error.errors[0].message }));
				setIsFormValid && setIsFormValid(prev => ({ ...prev, [currentPath]: false }));
			}
		}
	};

	const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		handleChange(e);
		validateField(name, value);
	};

	return isLoading ? (
		<div className='mx-4'>
			<Loader />
		</div>
	) : (
		<div className='mx-4 rounded-lg bg-white shadow'>
			
			<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
				<div className='col-span-2'>
					<AppInputField
						id='name'
						label='Client Name'
						value={formData.name}
						onChange={handleFieldChange}
						error={errors.name}
						required
					/>
				</div>

				<div className=''>
					<AppInputField
						id='email'
						label='Email'
						value={formData.email}
						onChange={handleFieldChange}
						error={errors.email}
						required
					/>
				</div>

				<div className=''>
					<AppInputField
						id='phone'
						label='Phone'
						value={formData.phone}
						onChange={handleFieldChange}
						error={errors.phone}
						tooltip='Enter a valid phone number starting with +, followed by country code. You may include spaces or dashes.'
						required
					/>
				</div>

				<div className='col-span-2'>
					<AppInputField
						id='address_line1'
						label='Address Line 1'
						value={formData.address_line1}
						onChange={handleFieldChange}
						error={errors.address_line1}
					/>
				</div>

				<div className='col-span-2'>
					<AppInputField
						id='address_line2'
						label='Address Line 2'
						value={formData.address_line2}
						onChange={handleFieldChange}
						error={errors.address_line2}
					/>
				</div>

				<div className=''>
					<AppInputField
						id='city'
						label='City'
						value={formData.city}
						onChange={handleFieldChange}
						error={errors.city}
					/>
				</div>

				<div className=''>
					<AppInputField
						id='state'
						label='State'
						value={formData.state}
						onChange={handleFieldChange}
						error={errors.state}
					/>
				</div>

				<div className=''>
					<AppInputField
						id='postal_code'
						label='Postal Code'
						value={formData.postal_code}
						onChange={handleFieldChange}
						error={errors.postal_code}
					/>
				</div>

				<div className=''>
					<AppInputField
						id='country'
						label='Country'
						value={formData.country}
						onChange={handleFieldChange}
						error={errors.country}
					/>
				</div>
				<div className='col-span-2'>
					<DynamicFormFields
						formFields={formData?.id ? JSON.parse(formData?.dynamic_values || '[]') : formFields}
						formData={formData}
						handleChange={handleChange}
					/>
				</div>
			</div>
		</div>
	);
}
