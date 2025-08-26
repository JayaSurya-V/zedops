import React from 'react';
import { Head, router } from '@inertiajs/react';
import _app from '@/pages/_app';
import { Button } from '@/components/ui';
import {  Workflow } from 'lucide-react';
import { WorkflowList } from '@/components/supply-chain/workflow/WorkflowList';

export default function WorkflowDashboardPage() {
	return (
		<>
			<Head title="Workflow Dashboard" />
			<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Workflow Dashboard</h2>
						<p className='text-muted-foreground'>Manage all your workflow</p>
					</div>
					<div className='flex items-center gap-2'>
						<Button onClick={() => {
							router.visit('/workflow/template');
						}}>
							<Workflow />
							Manage Workflow Template
						</Button>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<div className='flex w-full flex-col'>
						<div className=''>
							<WorkflowList />
						</div>
					</div>
				</div>
			</div>
		</>
	);
}

WorkflowDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
