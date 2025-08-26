import React, { useState } from 'react';
import { XIcon } from 'lucide-react';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import { Link, router } from '@inertiajs/react';
import EmployeeFormFields from '@/components/A_people-management/directory/form/EmployeeFormFields';

export default function CreateEditEmployeeForm({ type, company_id }: { type: string; company_id: string }) {
	const currentPath = window.location.pathname;
	const lastSegment = currentPath.substring(currentPath.lastIndexOf('/') + 1);

	const [formData, setFormData] = useState({
		company_id: company_id,
		firstName: '',
		lastName: '',
		email: '',
		phone: '',
		jobTitle: '',
		classification: '',
		emergencyContactName: '',
		emergencyContactRelationship: '',
		emergencyContactPhone: '',
		dynamic_values: [],
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
	};

	const handleSubmit = () => {
		router.get(`/people-management/directory-list/${type}s`);
	};

	return (
		<div className='mx-auto mt-6 w-3/6'>
			<form>
				<div className='flex items-center justify-between px-4 sm:px-0'>
					<div>
						<h1 className='text-xl font-bold capitalize text-gray-900'>
							{lastSegment} {type} Directory
						</h1>
						<p className='mt-2 text-sm text-gray-700'></p>
					</div>
					<Link href={`/people-management/directory-list/${type}s`}>
						<button className='mt-1 text-gray-600 hover:text-gray-900'>
							<XIcon size={25} />
						</button>
					</Link>
				</div>

				<EmployeeFormFields currentPath={currentPath} formData={formData} handleChange={handleChange} />
			</form>

			<div className='flex items-center justify-end gap-x-3 px-4 py-4 sm:px-8'>
				<AppOutlineButton title='Cancel' onClick={() => router.get(`/people-management/directory-list/${type}s`)} />
				<AppButtonSolid title='Create Employee' onClick={handleSubmit} />
			</div>
		</div>
	);
}
