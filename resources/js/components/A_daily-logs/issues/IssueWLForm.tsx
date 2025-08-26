import React, { useEffect, useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DailyLog, Project } from '@/interface/projectmanagement.interface';
import axios from 'axios';
import { Toast } from '@/utils/toast';
import { router, usePage } from '@inertiajs/react';
import { z } from 'zod';
import SelectContactsWLList from '@/components/A_daily-logs/people/SelectContactsWLList';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { FileIcon, Trash2Icon } from 'lucide-react';
import { useDailyLogStore } from '@/stores';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';
import { format } from 'date-fns';

const CATEGORY = [
	{ id: 1, value: 'Engineering' },
	{ id: 2, value: 'Project Site' },
	{ id: 3, value: 'Schedule' },
	{ id: 4, value: 'Materials & Equipments' },
	{ id: 5, value: 'Safety' },
	{ id: 6, value: 'Quality' },
	{ id: 7, value: 'Meetings' },
	{ id: 8, value: 'People' },
	{ id: 9, value: 'Logistics' },
];

const ISSUE_TYPES = [
	{ id: 1, value: 'Critical' },
	{ id: 2, value: 'Major' },
	{ id: 3, value: 'Minor' },
	{ id: 4, value: 'Observation' },
];

const issueFormSchema = z.object({
	category: z.string().min(1, 'Category is required'),
	type: z.string().min(1, 'Issue type is required'),
	description: z.string().min(1, 'Description is required').max(500, 'Description must be less than 500 characters'),
	team: z.array(z.number()).optional(),
	team_user_to_notify: z.array(z.number()).optional(),
});

type IssueFormData = z.infer<typeof issueFormSchema>;

type ValidationErrors = Partial<Record<keyof IssueFormData, string>>;

export default function IssueWLForm({
	project,
	dailyLogDetails,
	setRefresh,
	onSuccess,
	setOpen,
}: {
	project: Project;
	dailyLogDetails?: DailyLog;
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
	onSuccess?: () => void;
	setOpen: (open: boolean) => void;
}) {
	const [formData, setFormData] = useState<IssueFormData>({
		category: '',
		type: '',
		description: '',
	});
	const { issuesPeople, setIssuesPeople } = useDailyLogStore();
	const [errors, setErrors] = useState<ValidationErrors>({});
	const [isLoading, setIsLoading] = useState(false);
	const [openAssignedToDrawer, setOpenAssignedToDrawer] = useState(false);
	const [newAttachments, setNewAttachments] = useState<File[]>([]);

	const validateForm = (): boolean => {
		try {
			issueFormSchema.parse(formData);
			setErrors({});
			return true;
		} catch (error) {
			if (error instanceof z.ZodError) {
				const validationErrors: ValidationErrors = {};
				error.errors.forEach(err => {
					if (err.path[0]) {
						validationErrors[err.path[0] as keyof IssueFormData] = err.message;
					}
				});
				setErrors(validationErrors);
			}
			return false;
		}
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files.length <= 3) {
			setNewAttachments(Array.from(e.target.files));
		} else {
			Toast.error('Please select only 2 or 3 files');
		}
	};

	const handleSubmit = async () => {
		if (!validateForm()) {
			Toast.error('Please fill all required fields correctly');
			return;
		}
		if (issuesPeople.people.length > 0) {
			formData.team = issuesPeople.people.map(person => person.id);
            formData.team_user_to_notify = issuesPeople.people
                .filter((person: any) => person.user_id !== null)
                .map((person: any) => person.user_id);
		}
		const daily_log_created_at = dailyLogDetails?.created_at
			? format(new Date(dailyLogDetails.created_at), 'MMMM do, yyyy h:mm a')
			: '';

		router.post(
			'/project-management/issues-and-concerns/add',
			{
				...formData,
				project_id: project.id,
				daily_log_id: dailyLogDetails?.id,
				attachments: newAttachments,
				project_name: project.project_name,
				daily_log_created_at,
			},
			{
				onBefore: () => {
					setIsLoading(true);
				},
				onSuccess: () => {
					Toast.success('Issue added successfully');
					setFormData({ category: '', type: '', description: '' });
					setRefresh(prev => !prev);
					onSuccess?.();
					setOpen(false);
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || 'Failed to add issue');
				},
				onFinish: () => {
					setIsLoading(false);
				},
			}
		);
	};

	useEffect(() => {
		setIssuesPeople({ people: [] });
	}, [project?.id]);

	const attachmentsList = () => {
		const removeNewAttachment = (indexToRemove: number) => {
			setNewAttachments(prevAttachments => prevAttachments.filter((_, index) => index !== indexToRemove));
		};
		return (
			<>
				{newAttachments.length > 0 && (
					<div className='col-span-full'>
						<div className='mt-2 space-y-2'>
							<h4 className='text-sm font-medium text-gray-700'>New Attachments</h4>
							{newAttachments.map((file, index) => (
								<div
									key={index}
									className='flex items-center justify-between rounded-md border border-gray-200 p-2'
								>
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
							placeholder={project?.project_name}
						/>
					</div>

					<div className='col-span-full'>
						<Label className='ml-1'>Select Category</Label>
						<Select
							value={formData.category}
							onValueChange={value => {
								setFormData(prev => ({ ...prev, category: value }));
								setErrors(prev => ({ ...prev, category: undefined }));
							}}
						>
							<SelectTrigger
								className={`mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900 ${errors.category ? 'border-red-500' : ''}`}
							>
								<SelectValue placeholder='Select Category' />
							</SelectTrigger>
							<SelectContent>
								{CATEGORY.map(category => (
									<SelectItem key={category.id} value={category.value}>
										{category.value}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{errors.category && <p className='mt-1 text-sm text-red-500'>{errors.category}</p>}
					</div>

					<div className='col-span-full'>
						<Label className='ml-1'>Issue Type</Label>
						<Select
							value={formData.type}
							onValueChange={value => {
								setFormData(prev => ({ ...prev, type: value }));
								setErrors(prev => ({ ...prev, type: undefined }));
							}}
						>
							<SelectTrigger
								className={`mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900 ${errors.type ? 'border-red-500' : ''}`}
							>
								<SelectValue placeholder='Select Type' />
							</SelectTrigger>
							<SelectContent>
								{ISSUE_TYPES.map(type => (
									<SelectItem key={type.id} value={type.value}>
										{type.value}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{errors.type && <p className='mt-1 text-sm text-red-500'>{errors.type}</p>}
					</div>
					<div className='mb-5'>
						<Label className='ml-1'>Assign To (Action By)</Label>
						<div className='flex items-center px-2'>
							<div
								className='ml-2 flex h-0 w-full cursor-pointer rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0'
								aria-label='text'
								onClick={() => setOpenAssignedToDrawer(true)}
							>
								{issuesPeople && issuesPeople.people.length > 0 ? (
									<>
										{issuesPeople.people.slice(0, 2).map((employee: any, index: number) => (
											<div key={employee.id} className='flex'>
												<div>
													{employee.first_name} {employee.last_name}
												</div>
												{index < Math.min(issuesPeople.people.length - 1, 1) && (
													<span>&nbsp;&nbsp;•&nbsp;&nbsp;</span>
												)}
											</div>
										))}
										{issuesPeople.people.length > 2 && (
											<span>&nbsp;+ {issuesPeople.people.length - 2} more</span>
										)}
									</>
								) : (
									<span className='text-gray-400'>No team members selected</span>
								)}
							</div>
						</div>
					</div>

					<div className='col-span-full'>
						<Label className='ml-1'>Description</Label>
						<AppTextAreaField
							label=''
							id='description'
							name='description'
							value={formData.description}
							onChange={e => {
								setFormData(prev => ({ ...prev, description: e.target.value }));
								setErrors(prev => ({ ...prev, description: undefined }));
							}}
						/>
						{errors.description && <p className='mt-1 text-sm text-red-500'>{errors.description}</p>}
					</div>

					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='attachments'>
							Attachments
						</Label>
						<Input
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'
							type='file'
							id='attachments'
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
						projectId={project?.id}
						existingUserIds={issuesPeople?.people.map(person => person.id)}
						dailyLogId={dailyLogDetails?.id}
						setOpen={setOpenAssignedToDrawer}
						type='issues'
					/>
				}
			/>
		</>
	);
}
