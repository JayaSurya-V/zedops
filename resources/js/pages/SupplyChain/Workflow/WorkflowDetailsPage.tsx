import React from 'react';
import { Head } from '@inertiajs/react';
import _app from '@/pages/_app';
import BackButton from '@/components/A_shared/BackButton';
import { WorkflowDetails } from '@/components/supply-chain/workflow/WorkflowDetails';

export default function ConfigureWorkflowPage() {
	return (
		<>
			<Head title='Workflow Dashboard' />
			<div className='m-4 flex-1 space-y-4 rounded-lg border bg-white p-8 px-16 pt-6 sm:px-16 lg:px-8'>
				<div className='mb-6 flex items-center'>
					<BackButton label='' to='/workflow' />
					<div className='ml-4'>
						<h2 className='text-xl font-bold'>Workflow : WFT-101010</h2>
						<p className='text-gray-500'>You can view the workflow here.</p>
					</div>
				</div>

				<WorkflowDetails />
			</div>
		</>
	);
}

ConfigureWorkflowPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
