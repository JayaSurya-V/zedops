import React from 'react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/solid';

export default function DrawerWrapperRightLg({
	open,
	setOpen,
	title,
	children,
}: {
	open: boolean;
	setOpen: (open: boolean) => void;
	title: string;
	children: React.ReactNode;
}) {
	return (
		<Dialog open={open} onClose={setOpen} className='relative z-50'>
			<DialogBackdrop
				transition
				className='fixed inset-0 bg-gray-500/75 transition-opacity duration-500 ease-in-out data-[closed]:opacity-0'
			/>
			<div className='fixed inset-0' />
			<div className='fixed inset-0 overflow-hidden'>
				<div className='absolute inset-0 overflow-hidden'>
					<div className='pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10 sm:pl-16'>
						<DialogPanel
							transition
							className='pointer-events-auto w-screen max-w-6xl transform transition duration-500 ease-in-out data-[closed]:translate-x-full sm:duration-500'
						>
							<div className='flex h-full flex-col overflow-y-scroll bg-gray-100'>
								<div className='sticky top-0 flex items-center justify-between bg-white px-6 py-[18px] shadow'>
									<DialogTitle className='text-lg font-semibold capitalize text-gray-900'>
										{title}
									</DialogTitle>
									<button
										type='button'
										onClick={() => setOpen(false)}
										className='rounded-md bg-white text-gray-400 hover:text-gray-500 focus:ring-2 focus:ring-indigo-500'
									>
										<span className='sr-only'>Close panel</span>
										<XMarkIcon className='size-6' />
									</button>
								</div>
								<div className='max-h-[calc(113vh-200px)] overflow-y-auto'>{children}</div>
							</div>
						</DialogPanel>
					</div>
				</div>
			</div>
		</Dialog>
	);
}
