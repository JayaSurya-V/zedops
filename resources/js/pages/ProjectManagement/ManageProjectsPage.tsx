import _app from '@/pages/_app';
import ManageProjectDetails from '@/components/A_project-management/manage-projects/ManageProjectDetails';
import React, { Suspense } from 'react';
import { Project, User, Role, GroupedUsers, DailyLog } from '@/interface/projectmanagement.interface';
import { Head } from '@inertiajs/react';

export default function ManageProjectsPage() {
	return (
		<>
			<Head title='Manage Projects' />
			<Suspense fallback={<div>Loading...</div>}>
				<ManageProjectDetails />
			</Suspense>
		</>
	);
}

ManageProjectsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
