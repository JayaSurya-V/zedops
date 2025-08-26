import _app from '@/pages/_app';
import React, { Suspense } from 'react';
import CreateEditInspectionForm from '@/components/A_project-management/inspections/CreateEditInspectionForm';
import { Head } from '@inertiajs/react';

export default function CreateEditInspectionPage() {
	const isEdit = false;
	return (
		<>
			<Head title={isEdit ? 'Edit Inspection' : 'Create Inspection'} />
			<Suspense fallback={<div>Loading...</div>}>
				<div className='px-4'>
						<CreateEditInspectionForm />
				</div>
			</Suspense>
		</>
	);
}

CreateEditInspectionPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
