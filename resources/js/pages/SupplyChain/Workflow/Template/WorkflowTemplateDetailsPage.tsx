import React from 'react';
import { Head } from '@inertiajs/react';
import _app from '@/pages/_app';
import BackButton from '@/components/A_shared/BackButton';
import { WorkflowTemplateDetails } from '@/components/supply-chain/workflow/template/WorkflowTemplateDetails';

export default function WorkflowTemplateDetailsPage() {
	return (
		<>
			<Head title='Workflow Template' />
			<div className='m-4 flex-1 space-y-4 rounded-lg border bg-white p-8 px-16 pt-6 sm:px-16 lg:px-8'>
				<div className='mb-6 flex items-center'>
					<BackButton label='' to='/workflow/template' />
					<div className='ml-4'>
						<h2 className='text-xl font-bold'>Workflow Template : WFT-101010</h2>
						<p className='text-gray-500'>You can manage the workflow template here.</p>
					</div>
				</div>

				<WorkflowTemplateDetails />
			</div>
		</>
	);
}

WorkflowTemplateDetailsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
