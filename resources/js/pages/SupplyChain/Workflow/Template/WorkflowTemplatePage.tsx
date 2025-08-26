import React from 'react';
import { Head } from '@inertiajs/react';
import _app from '@/pages/_app';
import { WorkflowTemplateList } from '@/components/supply-chain/workflow/template/WorkflowTemplateList';

export default function WorkflowTemplatePage() {
	return (
		<>
			<Head title='Workflow Template' />
			<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Workflow Template</h2>
						<p className='text-muted-foreground'>
							Manage all your workflow templates.
						</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<div className='flex w-full flex-col'>
						<WorkflowTemplateList />
					</div>
				</div>
			</div>
		</>
	);
}

WorkflowTemplatePage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
