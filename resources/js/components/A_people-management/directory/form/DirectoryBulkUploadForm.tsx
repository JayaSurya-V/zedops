import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { Upload, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import { Toast } from '@/utils/toast';
import axios from 'axios';
import * as z from 'zod';

interface ValidationError {
	error: string;
	record: {
		row: number;
		first_name?: string;
		last_name?: string;
		name?: string;
		email?: string;
		phone?: string;
		job_title?: string;
		classification?: string;
		emergency_contact?: string;
		emergency_contact_name?: string;
		emergency_contact_phone?: string;
		emergency_contact_relationship?: string;
		emp_id?: number | string;
		address?: string;
		city?: string;
		country_state?: string;
		state?: string;
		zip?: string | number;
		postal_code?: string | number;
		website?: string;
		industry_type?: string;
		country?: string;
	};
}
const formSchema = z.object({
	company_id: z.string().min(1, 'Please select a company'),
	file: z
		.any()
		.refine(val => val != null && val !== undefined, 'File is required')
		.refine(file => {
			if (!file) return false;
			const validTypes = [
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
				'application/vnd.ms-excel', // xls
				'text/csv', // csv
			];
			return validTypes.includes(file.type);
		}, 'File must be .xlsx, .xls, or .csv'),
});

interface DirectoryBulkUploadFormProps {
	currentPath: string;
	setValidationErrors: (value: ValidationError[]) => void;
	setOpenDialog: (value: boolean) => void;
	companyId: number | null;
	setRefresh?: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function DirectoryBulkUploadForm({
	currentPath = '',
	companyId,
	setOpenDialog,
	setValidationErrors,
	setRefresh,
}: DirectoryBulkUploadFormProps) {
	const [file, setFile] = useState<File | null>(null);
	const [isUploading, setIsUploading] = useState(false);

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			company_id: companyId ? companyId.toString() : undefined,
		},
	});

	const onSubmit = (formData: z.infer<typeof formSchema>) => {
		setIsUploading(true);
		const data = new FormData();
		data.append('file', formData.file);
		if (companyId) {
			data.append('company_id', companyId.toString());
		} else if (formData.company_id) {
			data.append('company_id', formData.company_id);
		}

		router.post(`/directory/${currentPath}/bulk-upload`, data, {
			onSuccess: (response: any) => {
				const flashMessage = response.props.auth.flash.message;

				if (flashMessage) {
					if (flashMessage.failed) {
						setValidationErrors(flashMessage.failed);
						localStorage.setItem(`error_bulk_upload_${currentPath}`, JSON.stringify(flashMessage.failed));
					}
					if (flashMessage.message) {
						Toast.success(flashMessage.message);
					} else {
						Toast.error('Check your uploaded file');
					}
				}
				setRefresh?.(prev => !prev);
			},
			onError: errors => {
				Toast.error(Object.values(errors)[0] || 'Failed to upload employees');
			},
			onFinish: () => {
				setOpenDialog(false);
				setIsUploading(false);
				!setRefresh && router.visit(`/people-management/directory-list/${currentPath}`);
			},
		});
	};
	const downloadTemplate = async () => {
		try {
			const response = await axios.get(route('directory.employee.download-template', currentPath), {
				responseType: 'blob',
			});

			// Create blob URL from response
			const blob = new Blob([response.data], { type: 'text/csv' });
			const url = window.URL.createObjectURL(blob);

			// Create temporary link and trigger download
			const a = document.createElement('a');
			const filename = `${currentPath}_template.csv`;
			a.href = url;
			a.download = filename;
			document.body.appendChild(a);
			a.click();

			// Cleanup
			window.URL.revokeObjectURL(url);
			document.body.removeChild(a);
			Toast.success('Template downloaded successfully');
		} catch (error) {
			Toast.error('Failed to download template');
			console.error('Download error:', error);
		}
	};

	return (
		<div className='mx-4 mt-4 max-w-2xl space-y-8'>
			<Card className=''>
				<CardHeader>
					<div className='mt-0 text-lg font-semibold capitalize text-gray-700'>
						Bulk Upload {currentPath?.slice(0, -1)} Data
					</div>
					<p className='text-sm text-gray-500'>
						Upload a CSV file containing {currentPath?.slice(0, -1)} details to quickly onboard multiple {currentPath?.slice(0, -1) === 'employee' ? 'users' : currentPath?.slice(0, -1) + 's'}.
					</p>
				</CardHeader>
				<CardContent>
					<div className='space-y-4'>
						<Label htmlFor='file-upload' className='block text-sm font-medium text-gray-600'>
							Upload CSV File
						</Label>
						<div className='relative flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 text-center hover:border-gray-400'>
							<Upload className='mb-3 size-10 text-gray-400' />
							<span className='mt-2 text-sm text-gray-500'>
								{file ? file.name : 'Click to upload or drag and drop'}
							</span>
							<p className='text-sm text-gray-600'>
								Drag & drop a CSV file here, or click to select one.
							</p>
							<Input
								type='file'
								accept='.xlsx, .xls, .csv'
								id='file-upload'
								disabled={isUploading}
								onChange={e => {
									e.preventDefault();
									const file = e.target.files?.[0];
									if (file) {
										setFile(file);
										form.setValue('file', file);
									}
								}}
								className='absolute inset-0 h-full w-full opacity-0'
							/>
						</div>
						{file && (
							<AppButtonSolid
								title={isUploading ? 'Uploading...' : 'Upload CSV File'}
								className={
									'mx-auto flex w-full items-center justify-center' +
									(isUploading ? ' opacity-50' : '')
								}
								onClick={() => {
									onSubmit(form.getValues());
								}}
								disabled={isUploading || !file}
							/>
						)}
					</div>
				</CardContent>
			</Card>
			<div className='text-center'>
				<a
					onClick={downloadTemplate}
					href='#'
					className='text-sm font-semibold text-emerald-600 hover:underline'
				>
					Download Sample CSV
				</a>
			</div>
		</div>
	);
}
