import React, { useState } from 'react';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import CreateEditProjectForm from '@/components/A_project-management/create-edit-project/CreateEditProjectForm';

export default function CreateEditProjectDialog({ buttonTitle }: { buttonTitle: string }) {
	const [open, setOpen] = useState<boolean>(false);

	return (
		<>
			<button
				onClick={() => setOpen(!open)}
				className='ml-1.5 flex rounded-md bg-emerald-700 px-4 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700'
			>
				<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='currentColor' className='mr-2 mt-0.5 size-4'>
					<path d='M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z' />
				</svg>
				{buttonTitle}
			</button>

			<DrawerWrapperRight open={open} setOpen={setOpen} title='Create Project' children={<CreateEditProjectForm />} />
		</>
	);
}
