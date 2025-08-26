import { Button } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import React from 'react';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const reviewSteps = [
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
		showNote: true,
	},
	{
		id: 2,
		step: 'Secondary Material Check Review',
		role: 'Project Engineer',
		person: 'Aravind Kumar',
		dueDate: '07 Aug 2025',
		status: 'Pending',
		statusClass: 'bg-accent',
		note: '',
		noteClass: '',
		badgeClass: '',
		showNote: false,
	},
];

export function CurrentWorkflowTimeline() {
	const [openRespond, setOpenRespond] = React.useState(false);

	return (
		<div className='m-3 rounded-lg border bg-gray-100 p-3'>
			<div className='flex items-start justify-between'>
				<div className='ml-2'>
					<div className='text-base font-bold'>Current Workflow</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						Started :&nbsp;
						<span className={'font-semibold'}>30 July 2025, 11:30 AM</span>&nbsp;
					</div>
				</div>
			</div>
			<div className='relative mx-1 my-3 rounded-lg border bg-white p-4'>
				{!openRespond && (
					<ul role='list' className='space-y-8'>
						{reviewSteps.map((step, idx) => (
							<li key={step.id} className='relative flex gap-x-4'>
								{idx !== reviewSteps.length - 1 && (
									<div className='absolute -bottom-5 left-0 top-8 flex w-6 justify-center'>
										<div className='w-px bg-gray-300' />
									</div>
								)}

								<div className='relative mt-1 flex size-6 flex-none items-center justify-center bg-white'>
									<div
										className={`h-6 w-6 rounded-full ${step.statusClass} text-center text-[10px] font-bold leading-6 text-white shadow-sm`}
									>
										{step.id}
									</div>
								</div>

								<div className='flex-auto py-0.5'>
									<div className='text-base font-bold'>{step.step}</div>

									<div className='mt-1 grid grid-cols-12 items-start gap-4'>
										<div className='col-span-3 space-y-1'>
											<p className='mt-0.5 text-sm font-medium text-gray-500'>{step.role}</p>
											<p
												className={`mt-0.5 text-sm font-medium ${step.status === 'Rejected' ? 'text-destructive' : 'text-gray-500'}`}
											>
												Due Date
											</p>
										</div>
										<div className='col-span-9 ml-auto mr-2 space-y-1 text-right'>
											<p className='mt-0.5 text-sm font-medium text-gray-500'>{step.person}</p>
											<p
												className={`mt-0.5 text-sm font-medium ${step.status === 'Rejected' ? 'text-destructive' : 'text-gray-500'}`}
											>
												{step.dueDate}
											</p>
										</div>
									</div>

									{step.showNote ? (
										<div
											className={`my-3 rounded-lg border p-3 text-sm font-medium ${step.noteClass}`}
										>
											{step.note}
										</div>
									) : (
										<div className='my-3' onClick={() => setOpenRespond(true)}>
											<Button size='sm'>Respond</Button>
										</div>
									)}

									{step.status !== 'Pending' && (
										<Badge className={step.badgeClass}>{step.status}</Badge>
									)}
								</div>
							</li>
						))}
					</ul>
				)}

				{openRespond && (
					<div className='flex flex-col justify-center'>
						<div className='grid grid-cols-6 gap-3'>
							<div className={'col-span-4 -mt-1'}>
								<label className={'filter-label'}>Select Response</label>
								<div className='mt-1'>
									<Select value={'Approve'} onValueChange={value => {}}>
										<SelectTrigger>
											<SelectValue placeholder='Select Response' />
										</SelectTrigger>
										<SelectContent>
											<SelectGroup>
												<SelectItem value='approve'>Approve</SelectItem>
												<SelectItem value='return'>Return</SelectItem>
												<SelectItem value='rejected'>Rejected</SelectItem>
											</SelectGroup>
										</SelectContent>
									</Select>
								</div>
							</div>
						</div>
						<div className='mt-4'>
							<label className={'filter-label'}>Reason for Response</label>
							<div className='mt-1'>
								<Textarea rows={3} placeholder='Add response ...' />
							</div>
						</div>
						<div className='mt-4 flex space-x-2'>
							<Button variant={'outline'} onClick={() => setOpenRespond(false)}>Cancel</Button>
							<Button onClick={() => setOpenRespond(false)}>Submit Response</Button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
