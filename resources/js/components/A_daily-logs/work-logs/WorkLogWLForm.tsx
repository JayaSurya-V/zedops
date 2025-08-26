import React, { useEffect, useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DailyLog, Project, Unit } from '@/interface/projectmanagement.interface';
import { Toast } from '@/utils/toast';
import { router, usePage } from '@inertiajs/react';
import SelectContactsWLList from '@/components/A_daily-logs/people/SelectContactsWLList';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { useDailyLogStore } from '@/stores';
import { FileIcon, Trash2Icon } from 'lucide-react';

const WORK_TYPE = [
	{ id: 1, key: 'main-work', value: 'Main Work' },
	{ id: 2, key: 'over-time', value: 'Over Time' },
];

const UOM = [
	{ id: 1, key: 'kg', value: 'KG' },
	{ id: 2, key: 'mt', value: 'Meters' },
	{ id: 3, key: 'lg', value: 'Length' },
];

export default function WorkLogWLForm({
	setOpen,
	setRefresh,
}: {
	setOpen: (open: boolean) => void;
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
}) {
	const { project, units, dailyLogDetails } = usePage().props as unknown as {
		project: Project;
		units: Unit[];
		dailyLogDetails: DailyLog;
	};
	const { workLogPeople, setWorkLogPeople } = useDailyLogStore();
	const [formData, setFormData] = useState<any>({
		project_id: project.id,
		activity_name: '',
		quantity: '',
		unit_id: '',
		team: '',
		work_type: '',
		attachments: '',
	});
	const [isLoading, setIsLoading] = useState(false);
	const [openAssignedToDrawer, setOpenAssignedToDrawer] = useState(false);
	const [newAttachments, setNewAttachments] = useState<File[]>([]);

	const handleInputChange = (value: string, field: string) => {
		setFormData({ ...formData, [field]: value });
	};

	const handleSubmit = async () => {
		setIsLoading(true);
		if (workLogPeople.people.length > 0) {
			formData.team = workLogPeople.people.map(person => person.id);
		}
		router.post(
			route('store-work-log'),
			{ ...formData, daily_log_id: dailyLogDetails?.id, attachments: newAttachments },
			{
				onSuccess: () => {
					Toast.success('Work log added successfully');
					setOpen(false);
					setRefresh(prev => !prev);
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || 'Failed to add work log');
				},
				onFinish: () => {
					setIsLoading(false);
				},
			}
		);
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files.length <= 3) {
			setNewAttachments(Array.from(e.target.files));
		} else {
			Toast.error('Please select only 2 or 3 files');
		}
	};

	const attachmentsList = () => {
		const removeNewAttachment = (indexToRemove: number) => {
			setNewAttachments(prevAttachments => prevAttachments.filter((_, index) => index !== indexToRemove));
		};

		useEffect(() => {
			setWorkLogPeople({ people: [] });
		}, [project?.id]);





		return (
			<>

				{newAttachments.length > 0 && (
					<div className='col-span-full'>

						<div className='mt-2 space-y-2'>
							<h4 className='text-sm font-medium text-gray-700'>New Attachments</h4>
							{newAttachments.map((file, index) => (
								<div key={index} className='flex items-center justify-between rounded-md border border-gray-200 p-2'>
									<div className='flex items-center space-x-2 text-sm text-gray-600'>
										<FileIcon className='h-4 w-4' />
										<span>{file.name}</span>
									</div>
									<button
										type='button'
										className='text-red-500 hover:text-red-700 focus:outline-none'
										onClick={() => removeNewAttachment(index)}
									>
										<Trash2Icon className='h-4 w-4' />
									</button>
								</div>
							))}
						</div>
					</div>
				)}
			</>
		);
	};

	return (
		<>
		{/* {JSON.stringify(allEmployees)} */}
			<div className='mx-4 mt-4 rounded-lg bg-white shadow'>
				<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='projectId'>
							Project Name
						</Label>
						<Input
							disabled
							className='mt-2 w-full cursor-not-allowed rounded-lg border px-3 py-2 placeholder:text-gray-900'
							type='text'
							id='projectId'
							placeholder={project.project_name}
						/>
					</div>

					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='activityName'>
							Activity Name
						</Label>
						<Input
							value={formData.activity_name}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-400'
							type='text'
							id='activityName'
							onChange={e => handleInputChange(e.target.value, 'activity_name')}
							placeholder={'Activity Name'}
						/>
					</div>

					<div className=''>
						<Label className='ml-1' htmlFor='quantity'>
							Quantity
						</Label>
						<Input
							value={formData.quantity}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-400'
							type='text'
							id='quantity'
							onChange={e => handleInputChange(e.target.value, 'quantity')}
							placeholder={'Quantity'}
						/>
					</div>

					<div className=''>
						<Label className='ml-1'>UOM</Label>
						<Select value={formData.unit_id} onValueChange={value => handleInputChange(value, 'unit_id')}>
							<SelectTrigger className={`mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900`}>
								<SelectValue placeholder='Select UOM' />
							</SelectTrigger>
							<SelectContent>
								{units.map(uom => (
									<SelectItem key={uom.id} value={uom.id.toString()}>
										{uom.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className=''>
						<Label className='ml-1'>Team</Label>
						<div className='flex items-center px-2'>
							<div
								className='ml-2 flex h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0'
								aria-label='text'
								onClick={() => setOpenAssignedToDrawer(true)}
							>
								{workLogPeople && workLogPeople.people.length > 0 ? (
									<>
										{workLogPeople.people.slice(0, 2).map((employee: any, index: number) => (
											<div key={employee.id} className='flex'>
												<div>{employee.name || `${employee.first_name} ${employee.last_name}`}</div>
												{index < Math.min(workLogPeople.people.length - 1, 1) && <span>&nbsp;&nbsp;•&nbsp;&nbsp;</span>}
											</div>
										))}
										{workLogPeople.people.length > 2 && <span>&nbsp;+ {workLogPeople.people.length - 2} more</span>}
									</>
								) : (
									<span className='text-gray-400'>No team members selected</span>
								)}
							</div>
						</div>
					</div>

					<div className=''>
						<Label className='ml-1'>Work Type</Label>
						<Select value={formData.work_type} onValueChange={value => handleInputChange(value, 'work_type')}>
							<SelectTrigger className={`mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900`}>
								<SelectValue placeholder='Select Work Type' />
							</SelectTrigger>
							<SelectContent>
								{WORK_TYPE.map(type => (
									<SelectItem key={type.id} value={type.key}>
										{type.value}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='attachments'>
							Attachments
						</Label>
						<Input
							type='file'
							value={formData.attachments}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'
							id='attachments'
							name='attachments'
							placeholder={'Attachments'}
							multiple
							onChange={e => handleFileChange(e)}
						/>
						{attachmentsList()}
					</div>
				</div>
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button variant='default' className='w-full capitalize' onClick={handleSubmit} disabled={isLoading}>
					{isLoading ? 'Saving...' : 'Save'}
				</Button>
			</div>

			<DrawerWrapperRight
				open={openAssignedToDrawer}
				setOpen={setOpenAssignedToDrawer}
				title='Select Employee'
				children={
					<SelectContactsWLList
						dailyLogId={dailyLogDetails?.id}
						projectId={project.id}
						existingUserIds={workLogPeople.people.map(person => person.id)}
						setOpen={setOpenAssignedToDrawer}
						type='work_log'
					/>
				}
			/>
		</>
	);
}
