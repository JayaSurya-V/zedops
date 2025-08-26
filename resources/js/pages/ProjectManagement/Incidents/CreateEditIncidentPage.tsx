import _app from '@/pages/_app';
import React, { Suspense } from 'react';
import CreateEditIncidentForm from '@/components/A_project-management/incidents/CreateEditIncidentForm';
import { Project } from '@/interface/projectmanagement.interface';
import { Head } from '@inertiajs/react';
import { Incident } from '@/interface/incident.interface';

export default function CreateEditIncidentPage({
	project,
	incident,
}: {
	project: { data: Project[] };
	incident?: Incident;
}) {
	const isEdit = !!incident;
	return (
		<>
			<Head title={isEdit ? 'Edit Incident' : 'Create Incident'} />
			<Suspense fallback={<div>Loading...</div>}>
				<div className='px-4'>
					<div className='flex sm:ml-16 sm:mt-0 sm:flex-none'>
						<CreateEditIncidentForm project={project?.data} incident={incident} />
					</div>
				</div>
			</Suspense>
		</>
	);
}

CreateEditIncidentPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
