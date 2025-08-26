import React, { useState, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { format, parseISO, isValid } from 'date-fns';
import { CalendarIcon, Plus, Search, User, Filter, Download, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import DailyLogListView from '@/components/A_project-management/manage-projects/daily-logs/DailyLogListView';
import { DailyLogInterface } from '@/interface/daily-logs.interface';
import { DAILY_LOGS } from '@/constants/daily-logs.constants';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import DailyLogFormFields from '@/components/A_project-management/manage-projects/daily-logs/DailyLogFormFields';
import { DailyLogAddFormData } from '@/interface/daily-log-form.interface';
import { Input } from '@/components/ui';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { Project, DailyLog } from '@/interface/projectmanagement.interface';

// Add this interface
interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

const FormSchema = z.object({
	dailyLogDate: z.date().nullable(),
});

export default function DailyLogMain() {
	const { project, dailyLogs } = usePage().props as unknown as {
		project: Project;
		dailyLogs?: DailyLog[];
	};
	const [searchTerm, setSearchTerm] = useState('');
	const [open, setOpen] = useState<boolean>(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const { auth } = usePage().props as unknown as { auth: Auth };

	// If user has no daily log permissions, return null
	if (auth.user.permissions.includes('projects.dailylog.none')) {
		return null;
	}

	// Check if user has read-only permissions
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	const form = useForm<z.infer<typeof FormSchema>>({
		resolver: zodResolver(FormSchema),
		defaultValues: {
			dailyLogDate: null,
		},
	});

	const selectedDate = form.watch('dailyLogDate');

	const [formData, setFormData] = useState<DailyLogAddFormData>({
		id: project?.id,
		projectId: project?.project_id,
		projectName: project?.project_name,
		arrivalDate: '',
		arrivalTime: '',
	});

	// Filter logs based on search term and selected date
	const filteredLogs = useMemo(() => {
		if (!dailyLogs) return [];

		return dailyLogs.filter(log => {
			const searchMatch =
				searchTerm.toLowerCase().trim() === '' ||
				log?.project?.project_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
				log?.supervisor?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
				log?.status?.toLowerCase().includes(searchTerm.toLowerCase());

			if (selectedDate) {
				try {
					const logDate = parseISO(log.arrival_date);
					if (!isValid(logDate)) return false;

					return (
						logDate.getDate() === selectedDate.getDate() &&
						logDate.getMonth() === selectedDate.getMonth() &&
						logDate.getFullYear() === selectedDate.getFullYear() &&
						searchMatch
					);
				} catch (error) {
					console.error('Error parsing date:', error);
					return false;
				}
			}

			return searchMatch;
		});
	}, [dailyLogs, searchTerm, selectedDate]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
	};

	const handleSubmit = () => {
		setIsSubmitting(true);
		router.post(
			`/project-management/${project?.id}/daily-logs/add`,
			{
				projectId: project?.id,
				arrivalDate: formData.arrivalDate,
				arrivalTime: formData.arrivalTime,
				supervisorId: auth.user.id,
			},
			{
				onSuccess: () => {
					Toast.success('Daily log created successfully');
					setOpen(false);
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || 'Failed to create daily log');
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			}
		);
	};

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearchTerm(e.target.value);
	};

	const clearFilters = () => {
		setSearchTerm('');
		form.reset();
	};

	return (
		<div className='flex h-full flex-col bg-gray-50'>
			{/* Header Section */}
			<div className='sticky top-0 z-10 border-b border-gray-200 bg-white'>
				<div className='px-6 py-4'>
					<div className='flex items-center justify-between'>
						<h1 className='text-2xl font-semibold text-gray-900'>Daily Logs</h1>
						{!isReadOnly && (
							<Button
								variant='default'
								className='flex items-center gap-2 bg-primary hover:bg-primary/90'
								onClick={() => setOpen(!open)}
							>
								<Plus className='h-4 w-4' />
								Create Daily Log
							</Button>
						)}
					</div>

					{/* Filters Bar */}
					<div className='mt-4 flex items-center gap-4'>
						<div className='relative max-w-md flex-1'>
							<Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
							<Input
								type='text'
								placeholder='Search by project name, supervisor, or status...'
								value={searchTerm}
								onChange={handleSearchChange}
								className='w-full border-border bg-secondary pl-10 focus:border-primary'
							/>
						</div>

						<Form {...form}>
							<div className='flex items-center gap-2'>
								<FormField
									control={form.control}
									name='dailyLogDate'
									render={({ field }) => (
										<FormItem className='flex'>
											<Popover>
												<PopoverTrigger asChild>
													<FormControl>
														<Button
															variant='outline'
															className={cn(
																'w-[200px] pl-3 text-left font-normal',
																!field.value && 'text-muted-foreground'
															)}
														>
															{field.value ? (
																format(field.value, 'PPP')
															) : (
																<span>Filter by date</span>
															)}
															<CalendarIcon className='ml-auto h-4 w-4 opacity-50' />
														</Button>
													</FormControl>
												</PopoverTrigger>
												<PopoverContent className='w-auto p-0' align='start'>
													<Calendar
														mode='single'
														selected={field.value || undefined}
														onSelect={field.onChange}
														initialFocus
													/>
												</PopoverContent>
											</Popover>
										</FormItem>
									)}
								/>
							</div>
						</Form>

						<Button
							variant='outline'
							className='flex items-center gap-2'
							onClick={clearFilters}
							disabled={!searchTerm && !selectedDate}
						>
							Clear Filters
						</Button>

						{/* {!isReadOnly && (
							<Button variant='outline' className='flex items-center gap-2'>
								<Download className='h-4 w-4' />
								Export
							</Button>
						)} */}
					</div>

					{/* Active Filters */}
					{(searchTerm || selectedDate) && (
						<div className='mt-2 flex items-center gap-2 text-sm text-muted-foreground'>
							<span>Active filters:</span>
							{searchTerm && <span>Search term: "{searchTerm}"</span>}
							{searchTerm && selectedDate && <span>•</span>}
							{selectedDate && <span>Date: {format(selectedDate, 'PP')}</span>}
						</div>
					)}
				</div>
			</div>

			{/* Main Content */}
			<div className='flex-1 p-6'>
				<div className='rounded-lg bg-white shadow'>
					<DailyLogListView dailyLogs={filteredLogs} projectId={project?.project_id} />
				</div>
			</div>

			{/* Create Daily Log Drawer */}
			<DrawerWrapperRight open={open} setOpen={setOpen} title='Create Daily Log'>
				<div className='mt-5'>
					<form>
						<DailyLogFormFields
							disableFields={{ calendar: true }}
							formData={formData}
							handleChange={handleChange}
							setFormData={setFormData}
						/>
					</form>
				</div>

				<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
					<Button variant='outline' className='w-full' onClick={() => setOpen(false)} disabled={isSubmitting}>
						Cancel
					</Button>
					<Button
						variant='default'
						className='w-full bg-primary hover:bg-primary/90'
						onClick={handleSubmit}
						disabled={isSubmitting}
					>
						{isSubmitting ? (
							<>
								<Loader2 className='mr-2 h-4 w-4 animate-spin' />
								Creating...
							</>
						) : (
							'Create Daily Log'
						)}
					</Button>
				</div>
			</DrawerWrapperRight>
		</div>
	);
}
