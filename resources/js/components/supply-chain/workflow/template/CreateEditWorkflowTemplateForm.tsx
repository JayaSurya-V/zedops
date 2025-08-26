import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from '@/components/ui/dialog';
import { Input } from '@/components/ui';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowDownIcon, PlusIcon, SaveIcon, XIcon } from 'lucide-react';
import { CheckIcon } from '@heroicons/react/20/solid';
import { router } from '@inertiajs/react';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/16/solid';

type Step = {
	id: number;
	name: string;
	role: string;
	durationDays?: string;
	notifyTo?: string;
	noOfDaysToComplete?: string;
};

interface CreateEditWorkflowFormProps {
	isEditMode?: boolean;
}

const STEPS = [
	{
		id: 1722898290001,
		name: 'Initial Approval',
		role: 'Project Manager',
		durationDays: '',
		notifyTo: 'Procurement Manager',
		noOfDaysToComplete: '2',
	},
	{
		id: 1722898290002,
		name: 'Secondary Approval',
		role: 'Purchase Manager',
		durationDays: '',
		notifyTo: 'Procurement Manager',
		noOfDaysToComplete: '3',
	},
];

const ROLE_OPTIONS = ['Project Manager', 'Procurement Manager', 'Purchase Manager'];

export const CreateEditWorkflowTemplateForm: React.FC<CreateEditWorkflowFormProps> = ({ isEditMode = false }) => {
	const [workflowId, setWorkflowId] = useState('');
	const [workflowTitle, setWorkflowTitle] = useState('');
	const [tools, setTools] = useState('');
	const [workflowDescription, setWorkflowDescription] = useState('');


	const [steps, setSteps] = useState<Step[]>(STEPS);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [editingStep, setEditingStep] = useState<Step | null>(null);

	const [stepName, setStepName] = useState('');
	const [assigneeRole, setAssigneeRole] = useState('');
	const [durationDays, setDurationDays] = useState('');
	const [notifyToRole, setNotifyToRole] = useState('');

	const handleAddOrUpdateStep = () => {
		if (editingStep) {
			setSteps(prev => prev.map(s => (s.id === editingStep.id ? { ...s, name: stepName, role: assigneeRole } : s)));
		} else {
			setSteps(prev => [...prev, { id: Date.now(), name: stepName, role: assigneeRole }]);
		}
		resetDialog();
	};

	const handleEdit = (step: Step) => {
		setEditingStep(step);
		setStepName(step.name);
		setAssigneeRole(step.role);
		setIsDialogOpen(true);
	};

	const handleDelete = (id: number) => {
		setSteps(prev => prev.filter(s => s.id !== id));
	};

	const resetDialog = () => {
		setEditingStep(null);
		setStepName('');
		setAssigneeRole('');
		setIsDialogOpen(false);
	};

	return (
		<div className='space-y-3'>
			<div className='rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-2'>
						<div className='text-base font-bold'>Workflow Template Information</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>
							Fill the basic information about the workflow template.
						</div>
					</div>
				</div>

				<div className='grid grid-cols-3 gap-6 rounded-lg border bg-white px-5 pb-5 pt-4'>
					<div className='space-y-2'>
						<label className={'label'}>Workflow Template ID</label>
						<Input
							value={workflowId}
							onChange={e => setWorkflowId(e.target.value)}
							placeholder='Enter Workflow ID'
						/>
					</div>

					<div className='space-y-2'>
						<label className={'label'}>Workflow Template Title</label>
						<Input
							value={workflowTitle}
							onChange={e => setWorkflowTitle(e.target.value)}
							placeholder='Workflow template for MR'
						/>
					</div>

					<div className='space-y-2'>
						<label className={'label'}>Select Tools</label>
						<Select value={tools} onValueChange={setTools}>
							<SelectTrigger>
								<SelectValue placeholder='Select Tools' />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value='mr'>Material Request</SelectItem>
								<SelectItem value='tr'>Transfer Request</SelectItem>
								<SelectItem value='pr'>Purchase Request</SelectItem>
								<SelectItem value='po'>Purchase Order</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className='space-y-2'>
						<label className={'label'}>Workflow Template Description</label>
						<Input
							value={workflowDescription}
							onChange={e => setWorkflowDescription(e.target.value)}
							placeholder='Enter Workflow Description'
						/>
					</div>
				</div>
			</div>

			<div className='rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-2'>
						<div className='text-base font-bold'>Add Approval Steps</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>
							Define the approval steps for the workflow template. You can add multiple steps as required.
						</div>
					</div>
					<div className='my-auto'></div>
				</div>
				<div className='my-12 flex'>
					<div className='mx-auto'>
						{steps.map((step, index) => (
							<div className=''>
								<div className='w-[400px] rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md'>
									<div className='grid grid-cols-6 items-start gap-4'>
										<div className='col-span-1 flex items-center justify-center'>
											<div className='h-9 w-9 rounded-full bg-accent text-center text-sm font-bold leading-9 text-white shadow-sm'>
												{index + 1}
											</div>
										</div>
										<div className='col-span-5'>
											<h3 className='mb-5 text-base font-semibold text-gray-800'>
												{step.name}
											</h3>
											<p className='mb-1 text-xs font-semibold uppercase text-gray-500'>Assignee Role</p>
											<p className='text-sm font-medium text-gray-800'>
												{step.role || 'Select Role'}
											</p>

											<p className='mb-1 mt-4 text-xs font-semibold uppercase text-gray-500'>Notification To Be Sent (Role)</p>
											<p className='text-sm font-medium text-gray-800'>
												{step.notifyTo || 'Select Role'}
											</p>

											<p className='mb-1 mt-4 text-xs font-semibold uppercase text-gray-500'>No of Days to Complete</p>
											<p className='text-sm font-medium text-gray-800'>
												{step.noOfDaysToComplete} Days
											</p>

											<div className='mt-6 flex space-x-2'>
												<Buttonxs
													label={'Edit'}
													icon={<PencilSquareIcon className={'h-3 w-3'} />}
													className='bg-secondary text-primary'
													onClick={() => handleEdit(step)}
												/>
												<Buttonxs
													label={'Delete'}
													icon={<TrashIcon className={'h-3 w-3'} />}
													className='bg-secondary text-destructive'
													onClick={() => handleDelete(step.id)}
												/>
											</div>
										</div>
									</div>
								</div>

								<div className='my-6 flex items-center justify-center text-gray-500'>
									<ArrowDownIcon />
								</div>
							</div>
						))}

						<Button
							className={'mx-auto flex items-center justify-center bg-white'}
							variant='outline'
							onClick={() => setIsDialogOpen(true)}
						>
							<PlusIcon className='h-4 w-4' />
							Add Step
						</Button>
					</div>
				</div>
			</div>

			<div className='flex pt-3'>
				<div className='mx-auto space-x-2'>
					<Button
						className='ml-auto bg-white'
						variant='outline'
						onClick={() => {
							router.visit('/workflow/template');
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
						<CheckIcon />
						Confirm
					</Button>
				</div>
			</div>

			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<div className='text-base font-bold'>{editingStep ? 'Edit Step' : 'Add Step'}</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>
							Provide step details for this approval.
						</div>
					</DialogHeader>

					<div className='space-y-4'>
						{/* Step Name */}
						<div>
							<label className='filter-label'>Step Name</label>
							<div className='mt-1'>
								<Input value={stepName} onChange={e => setStepName(e.target.value)} />
							</div>
						</div>

						{/* Assignee Role */}
						<div>
							<label className='filter-label'>Assignee Role</label>
							<div className='mt-1'>
								<Select value={assigneeRole} onValueChange={setAssigneeRole}>
									<SelectTrigger>
										<SelectValue placeholder='Select role' />
									</SelectTrigger>
									<SelectContent>
										{ROLE_OPTIONS.map(role => (
											<SelectItem key={role} value={role}>
												{role}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Duration (No. of Days) */}
						<div>
							<label className='filter-label'>No. of Days to Complete</label>
							<div className='mt-1'>
								<Input
									type='number'
									value={durationDays}
									onChange={e => setDurationDays(e.target.value)}
									placeholder='e.g. 2'
									min={1}
								/>
							</div>
						</div>

						{/* Send Notification To */}
						<div>
							<label className='filter-label'>Send Notification To (Role)</label>
							<div className='mt-1'>
								<Select value={notifyToRole} onValueChange={setNotifyToRole}>
									<SelectTrigger>
										<SelectValue placeholder='Select role' />
									</SelectTrigger>
									<SelectContent>
										{ROLE_OPTIONS.map(role => (
											<SelectItem key={role} value={role}>
												{role}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>
					</div>

					<DialogFooter className='pt-4'>
						<Button type='button' onClick={resetDialog} variant='outline'>
							Cancel
						</Button>
						<Button onClick={handleAddOrUpdateStep}>
							{editingStep ? 'Update Step' : 'Add Step'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

		</div>
	);
};
