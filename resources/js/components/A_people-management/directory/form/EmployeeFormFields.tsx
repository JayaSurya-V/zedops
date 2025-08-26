import React, { useState, useEffect } from 'react';
import { AppInputField } from '@/components/A_shared/AppInputField';
import axios from 'axios';
import DynamicFormFields from './DynamicFormFields';
import { Loader } from '@/components/A_shared/loader';
import { employeeSchema } from '@/validationSchema/Directory';
import { z } from 'zod';

interface EmployeeFormFieldsProps {
	formData: any;
	handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
	currentPath: string;
	setIsFormValid?: (value: Record<string, boolean>) => void;
}

export default function EmployeeFormFields({
	formData,
	handleChange,
	currentPath,
	setIsFormValid,
}: EmployeeFormFieldsProps) {
	const [formFields, setFormFields] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});

	const getDynamicData = async (currentPath: string) => {
		setIsLoading(true);
		try {
			const res = await axios.get(`/dynamic-forms/${currentPath}_form`);
			if (currentPath === 'employees' || currentPath === 'contractors' || currentPath === 'vendors') {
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
			employeeSchema.parse(formData);
			setErrors({});
			setIsFormValid && setIsFormValid({ employees: true });
			return true;
		} catch (error) {
			if (error instanceof z.ZodError) {
				setIsFormValid && setIsFormValid({ employees: false });
			}
			return false;
		}
	};

	const validateField = (name: string, value: string) => {
		try {
			const fieldSchema = employeeSchema.shape[name as keyof typeof employeeSchema.shape];
			if (fieldSchema) {
				fieldSchema.parse(value);
				setErrors(prev => ({ ...prev, [name]: '' }));
				// After successful field validation, validate entire form
				validateForm();
			}
		} catch (error) {
			if (error instanceof z.ZodError) {
				setErrors(prev => ({ ...prev, [name]: error.errors[0].message }));
				setIsFormValid && setIsFormValid({ employees: false });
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
		<div className='mx-4 rounded-lg border border-gray-200 bg-white shadow'>
			<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
				<div className=''>
					<AppInputField
						id='emp_id'
						label='Employee ID'
						value={formData.emp_id}
						onChange={handleFieldChange}
						error={errors.emp_id}
						required
					/>
				</div>
				<div className=''>
					<AppInputField
						id='first_name'
						label='First Name'
						value={formData.first_name}
						onChange={handleFieldChange}
						error={errors.first_name}
						required
					/>
				</div>

				<div className=''>
					<AppInputField
						id='last_name'
						label='Last Name'
						value={formData.last_name}
						onChange={handleFieldChange}
						error={errors.last_name}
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

				<div className=''>
					<AppInputField
						id='job_title'
						label='Job Title'
						value={formData.job_title}
						onChange={handleFieldChange}
						error={errors.job_title}
					/>
				</div>

				<div className=''>
					<AppInputField
						id='classification'
						label='Classification'
						value={formData.classification}
						onChange={handleFieldChange}
						error={errors.classification}
					/>
				</div>
			</div>

			<div className='mt-6 border-b px-8 pb-4 font-semibold'>Emergency Contact Information</div>

			<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
				<div className=''>
					<AppInputField
						id='emergency_contact_name'
						label='Contact Name'
						value={formData.emergency_contact_name}
						onChange={handleFieldChange}
						error={errors.emergency_contact_name}
						required
					/>
				</div>

				<div className=''>
					<AppInputField
						id='emergency_contact_relationship'
						label='Contact Relationship'
						value={formData.emergency_contact_relationship}
						onChange={handleFieldChange}
						error={errors.emergency_contact_relationship}
						required
					/>
				</div>

				<div className=''>
					<AppInputField
						id='emergency_contact_phone'
						label='Contact Phone'
						value={formData.emergency_contact_phone}
						onChange={handleFieldChange}
						error={errors.emergency_contact_phone}
						tooltip='Enter a valid phone number starting with +, followed by country code. You may include spaces or dashes.'
						required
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
