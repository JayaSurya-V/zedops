import React from 'react';
import { Head, router } from '@inertiajs/react';
import _app from '@/pages/_app';
import BackButton from '@/components/A_shared/BackButton';
import { Button } from '@/components/ui';
import { SaveIcon, SendIcon, XIcon } from 'lucide-react';
import { ConfigureWorkflowForm } from '@/components/supply-chain/workflow/ConfigureWorkflowForm';

export default function ConfigureWorkflowPage() {
	return (
		<>
			<Head title='Workflow Configure' />
			<div className='m-4 flex-1 space-y-4 rounded-lg border bg-white p-8 px-16 pt-6 sm:px-16 lg:px-8'>
				<div className='mb-6 flex items-center'>
					<BackButton label='' to='/workflow' />
					<div className='ml-4'>
						<h2 className='text-xl font-bold'>Configure Workflow : WFT-101010</h2>
						<p className='text-gray-500'>You can configure the workflow here.</p>
					</div>

					<div className='ml-auto space-x-2'>
						<Button
							className='ml-auto bg-white'
							variant='outline'
							onClick={() => {
								router.visit('/workflow');
							}}
						>
							<XIcon />
							Cancel
						</Button>

						<Button className='ml-auto bg-white' variant='outline' onClick={() => {}}>
							<SaveIcon />
							Save as Draft
						</Button>

						<Button
							className='ml-auto'
							onClick={() => {
								router.visit('/workflow');
							}}
						>
							<SendIcon />
							Confirm
						</Button>
					</div>
				</div>

				<ConfigureWorkflowForm />
			</div>
		</>
	);
}

ConfigureWorkflowPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
