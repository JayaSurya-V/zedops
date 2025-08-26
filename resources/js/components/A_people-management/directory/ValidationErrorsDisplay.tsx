import { Button } from '@/components/ui/button';
import { CircleX, Download } from 'lucide-react';
import { useState } from 'react';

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

interface ValidationErrorsDisplayProps {
	errors: ValidationError[];
	currentPath: string;
}

export const ValidationErrorsDisplay = ({ errors, currentPath }: ValidationErrorsDisplayProps) => {
	const [hideDialog, setHideDialog] = useState(true);
	const downloadErrorsAsCSV = (errors: ValidationError[]) => {
		let headers: string[] = [];
		if (currentPath === 'employees') {
			headers = [
				'Row',
				'Error',
				'first_name',
				'last_name',
				'email',
				'phone',
				'job_title',
				'classification',
				'emergency_contact_name',
				'emergency_contact_phone',
				'emergency_contact_relationship',
			];
		} else if (currentPath === 'contractors' || currentPath === 'vendors') {
			headers = [
				'Row',
				'Error',
				'name',
				'email',
				'phone',
				'address',
				'city',
				'country_state',
				'zip',
				'website',
				'industry_type',
			];
		} else if (currentPath === 'customers') {
			headers = ['Row', 'Error', 'name', 'email', 'phone', 'address', 'city', 'state', 'postal_code', 'country'];
		}

		let rows: (string | number)[][] = [];
		if (currentPath === 'employees') {
			rows = errors.map(error => [
				error.record.row,
				error.error,
				error.record.first_name || '',
				error.record.last_name || '',
				error.record.email || '',
				error.record.phone || '',
				error.record.job_title || '',
				error.record.classification || '',
				error.record.emergency_contact_name || '',
				error.record.emergency_contact_phone || '',
				error.record.emergency_contact_relationship || '',
			]);
		} else if (currentPath === 'contractors' || currentPath === 'vendors') {
			rows = errors.map(error => [
				error.record.row,
				error.error,
				error.record.name || '',
				error.record.email || '',
				error.record.phone || '',
				error.record.address || '',
				error.record.city || '',
				error.record.country_state || '',
				error.record.zip || '',
				error.record.website || '',
				error.record.industry_type || '',
			]);
		} else if (currentPath === 'customers') {
			rows = errors.map(error => [
				error.record.row,
				error.error,
				error.record.name || '',
				error.record.email || '',
				error.record.phone || '',
				error.record.address || '',
				error.record.city || '',
				error.record.state || '',
				error.record.postal_code || '',
				error.record.country || '',
			]);
		}
		const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');

		const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
		const link = document.createElement('a');
		link.href = URL.createObjectURL(blob);
		link.download = 'validation_errors.csv';
		link.click();
	};

	if (errors.length === 0) return null;

	return (
		<>
			{' '}
			{hideDialog && (
				<div className='mt-4 rounded-md bg-red-50 p-4'>
					<div className='mb-2 flex items-center justify-between'>
						<h4 className='font-medium text-red-800'>Validation Errors:</h4>
						<div className='flex items-center gap-2'>
							<Button
								variant='outline'
								size='sm'
								className='flex items-center gap-2'
								onClick={() => downloadErrorsAsCSV(errors)}
							>
								<Download className='h-4 w-4' />
							</Button>
							<Button
								variant='outline'
								size='sm'
								className='flex items-center gap-2'
								onClick={() => {
									localStorage.removeItem(`error_bulk_upload_${currentPath}`);
									setHideDialog(false);
								}}
							>
								<CircleX className='h-4 w-4 cursor-pointer' />
							</Button>
						</div>
					</div>
					<p className='mb-2 text-sm text-red-700'>
						Download the errors list to review and fix the issues, then try uploading again.
					</p>
					<ul className='mt-2 list-disc pl-5'>
						{errors.slice(0, 3).map((error, index) => (
							<li key={index} className='text-red-700'>
								{error.error} (Row: {error.record.row})
							</li>
						))}
						{errors.length > 3 && <li className='text-red-700'>And {errors.length - 3} more errors...</li>}
					</ul>
				</div>
			)}
		</>
	);
};
