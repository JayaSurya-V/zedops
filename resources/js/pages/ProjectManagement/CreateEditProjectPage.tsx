import _app from '@/pages/_app';
import React, { Suspense } from 'react';
import CreateEditProjectForm from '@/components/A_project-management/create-edit-project/CreateEditProjectForm';
import { Head } from '@inertiajs/react';
import { Project } from '@/interface/projectmanagement.interface';

interface Customer {
	id: number;
	name: string;
	phone: string;
	email: string;
	address_line1: string;
	address_line2: string;
	city: string;
	state: string;
	postal_code: string;
	country: string | null;

	created_at: string;
	updated_at: string;
}

export default function CreateEditProjectPage({ project, customers }: { customers: Customer[]; project?: Project }) {
	const isEdit = !!project;
	return (
		<>
			<Head title={isEdit ? 'Edit Project' : 'Create Project'} />
			<Suspense fallback={<div>Loading...</div>}>
				<div className='px-4'>
					<div className='flex sm:ml-16 sm:mt-0 sm:flex-none'>
						<CreateEditProjectForm project={project} />
					</div>
				</div>
			</Suspense>
		</>
	);
}

CreateEditProjectPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
