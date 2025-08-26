import { Button } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import React from 'react';

const approvedWorkflowSteps = [
	{
		id: 1,
		step: 'Initial Material Check Review',
		role: 'Project Engineer',
		person: 'Aravind Kumar',
		dueDate: '07 Aug 2025',
		status: 'Approved',
		statusClass: 'bg-accent',
		note: 'Material check review was approved and stock is available for the request.',
		noteClass: 'border-green-200 bg-green-100 text-primary',
		badgeClass: 'bg-accent',
	},
	{
		id: 2,
		step: 'Secondary Material Check Review',
		role: 'Project Engineer',
		person: 'Aravind Kumar',
		dueDate: '07 Aug 2025',
		status: 'Approved',
		statusClass: 'bg-accent',
		note: 'Material check review was approved and stock is available for the request.',
		noteClass: 'border-green-200 bg-green-100 text-primary',
		badgeClass: 'bg-accent',
	},
];

export function ApprovedWorkflowTimeline() {

	const [approvedWorkflowDetails, setApprovedWorkflowDetails] = React.useState(true);

	return (
		<div className='m-3 rounded-lg border bg-gray-100 p-3'>
			<div className='flex items-start justify-between'>
				<div className='ml-2'>
					<div className='text-base font-bold'>
						<span className='text-accent'>Approved Workflow</span>
					</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						Started On :&nbsp;
						<span className={'font-semibold'}>15 July 2025, 11:30 AM</span>&nbsp;
					</div>
				</div>

				<div className='my-auto'>
					<Button
						variant={'outline'}
						className={'bg-white'}
						onClick={() => setApprovedWorkflowDetails(prev => !prev)}
					>
						View
					</Button>
				</div>
			</div>
			{!approvedWorkflowDetails && (
				<div className='relative mx-1 my-3 rounded-lg border bg-white p-5'>
					<ul role='list' className='space-y-10'>
						{approvedWorkflowSteps.map((step, idx) => (
							<li key={step.id} className='relative flex gap-x-4'>
								{idx !== approvedWorkflowSteps.length - 1 && (
									<div className='absolute -bottom-8 left-0 top-8 flex w-6 justify-center'>
										<div className='w-[2px] rounded-2xl bg-gray-200' />
									</div>
								)}

								<div className='relative mt-1 flex size-6 flex-none items-center justify-center bg-white'>
									<div
										className={`h-6 w-6 rounded-full ${step.statusClass} text-center text-[10px] font-bold leading-6 text-white shadow-sm`}
									>
										{step.id}
									</div>
								</div>

								<div className='ml-1 flex-auto py-0.5'>
									<div className='text-base font-bold'>{step.step}</div>

									<div className='mt-1 grid grid-cols-12 items-start gap-4'>
										<div className='col-span-3 space-y-1'>
											<p className='mt-0.5 text-sm font-medium text-gray-500'>
												{step.role}
											</p>
											<p className={`mt-0.5 text-sm font-medium text-gray-500`}>
												Due Date
											</p>
										</div>
										<div className='col-span-9 ml-auto mr-2 space-y-1 text-right'>
											<p className='mt-0.5 text-sm font-medium text-gray-500'>
												{step.person}
											</p>
											<p className={`mt-0.5 text-sm font-medium text-gray-500`}>
												{step.dueDate}
											</p>
										</div>
									</div>

									<div
										className={`my-3 rounded-lg border p-3 text-sm font-medium ${step.noteClass}`}
									>
										{step.note}
									</div>

									<Badge className={step.badgeClass}>{step.status}</Badge>
								</div>
							</li>
						))}
					</ul>
				</div>
			)}
		</div>
	)
}
