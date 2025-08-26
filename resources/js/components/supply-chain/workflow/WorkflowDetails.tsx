import React from 'react';
import { ArrowDownIcon } from 'lucide-react';
import { WorkflowTemplateDetailsCard } from '@/components/supply-chain/workflow/template/WorkflowTemplateDetailsCard';
import { Badge } from '@/components/ui/badge';

interface ConfigureWorkflowFormProps {
	isEditMode?: boolean;
}

const STEPS = [
	{
		id: 1722898290001,
		name: 'Initial Approval',
		role: 'Project Manager',
		roleAssignee: 'Aravind Kumar',
		durationDays: '',
		notifyTo: 'Procurement Manager',
		noOfDaysToComplete: '2',
	},
	{
		id: 1722898290002,
		name: 'Secondary Approval',
		role: 'Purchase Manager',
		roleAssignee: 'Ajay Sharvesh',
		durationDays: '',
		notifyTo: 'Procurement Manager',
		noOfDaysToComplete: '3',
	},
];

export const WorkflowDetails: React.FC<ConfigureWorkflowFormProps> = () => {
	return (
		<div className='space-y-3'>
			<WorkflowTemplateDetailsCard />

			<div className='rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-2'>
						<div className='text-base font-bold'>Configure Steps</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>
							Here is the approval steps for the workflow template.
						</div>
					</div>
					<div className='my-auto'></div>
				</div>
				<div className='my-12 flex'>
					<div className='mx-auto'>
						{STEPS.map((step, index) => (
							<div className=''>
								<div className='w-[400px] rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md'>
									<div className='grid grid-cols-6 items-start gap-4'>
										<div className='col-span-1 flex items-center justify-center'>
											<div className='h-9 w-9 rounded-full bg-accent text-center text-sm font-bold leading-9 text-white shadow-sm'>
												{index + 1}
											</div>
										</div>
										<div className='col-span-5'>
											<h3 className='mb-5 text-base font-semibold text-gray-800'>{step.name}</h3>
											<p className='mb-1 text-xs font-semibold uppercase text-gray-500'>
												Assignee Role
											</p>
											<div className=''>
												<p className='text-sm font-medium text-gray-800'>
													{step.role || 'Select Role'}
												</p>
												<Badge className={'mt-2 px-4 py-0.5 text-sm'}>
													{step.roleAssignee}
												</Badge>
											</div>

											<p className='mb-1 mt-4 text-xs font-semibold uppercase text-gray-500'>
												Notification To Be Sent (Role)
											</p>
											<p className='text-sm font-medium text-gray-800'>
												{step.notifyTo || 'Select Role'}
											</p>

											<p className='mb-1 mt-4 text-xs font-semibold uppercase text-gray-500'>
												No of Days to Complete
											</p>
											<p className='text-sm font-medium text-gray-800'>
												{step.noOfDaysToComplete} Days
											</p>
										</div>
									</div>
								</div>

								{index < STEPS.length - 1 && (
									<div className='my-6 flex items-center justify-center text-gray-500'>
										<ArrowDownIcon />
									</div>
								)}
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
};
