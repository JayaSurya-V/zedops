import React from 'react';
import { Head, router } from '@inertiajs/react';
import _app from '@/pages/_app';
import BackButton from '@/components/A_shared/BackButton';
import { Button } from '@/components/ui';
import { SaveIcon, SendIcon, XIcon } from 'lucide-react';
import { CreateEditWorkflowTemplateForm } from '@/components/supply-chain/workflow/template/CreateEditWorkflowTemplateForm';

export default function CreateEditWorkflowTemplatePage() {
	const currentUrl = window.location.href;
	const lastRoute = currentUrl.split('/').pop();
	const isEditMode = lastRoute?.startsWith('edit');

	return (
		<>
			<Head title='Workflow Template' />
			<div className='m-4 flex-1 space-y-4 rounded-lg border bg-white p-8 px-16 pt-6 sm:px-16 lg:px-8'>
				<div className='mb-6 flex items-center'>
					{isEditMode && <BackButton label='' to='/workflow/template/details' />}
					{!isEditMode && <BackButton label='' to='/workflow/template' />}
					<div className='ml-4'>
						<h2 className='text-xl font-bold'>{isEditMode ? 'Edit' : 'Create'} Workflow Template</h2>
						<p className='text-gray-500'>You can manage the workflow template here.</p>
					</div>

					<div className='ml-auto space-x-2'>
						<Button
							className='ml-auto bg-white'
							variant='outline'
							onClick={() => {
								if (isEditMode) router.visit('/workflow/template/details');
								else router.visit('/workflow/template');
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
								router.visit('/workflow/template');
							}}
						>
							<SendIcon />
							Confirm
						</Button>
					</div>
				</div>

				<CreateEditWorkflowTemplateForm isEditMode={isEditMode} />
			</div>
		</>
	);
}

CreateEditWorkflowTemplatePage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
