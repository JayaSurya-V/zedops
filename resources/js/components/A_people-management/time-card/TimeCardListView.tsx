import React, { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { UserIcon } from '@heroicons/react/24/solid';
import { TimeCardsInterface } from '@/interface/time-cards.interface';
import TimeCardFormFields from '@/components/A_people-management/time-card/TimeCardFormFields';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui/input';
import {
	CircleStop,
	Pause,
	PlayIcon,
	Building2,
	Timer,
	Users,
	AlertCircle,
	ChevronLeft,
	ChevronRight,
	Loader2,
} from 'lucide-react';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Toast } from '@/utils/toast';
import { calculateElapsedTime } from '@/helper/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';

const ITEMS_PER_PAGE = 5;

export default function TimeCardListView({ timeCards }: { timeCards?: TimeCardsInterface[] }) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const [currentTime, setCurrentTime] = useState(new Date());
	const [open, setOpen] = useState<boolean>(false);
	const [currentPage, setCurrentPage] = useState(1);
	const [isLoading, setIsLoading] = useState({
		paused: false,
		resumed: false,
		checked_out: false,
	});
	const [formData, setFormData] = useState<TimeCardsInterface>({
		id: '',
		project_id: '',
		check_in: '12:00 AM',
		check_out: '',
		cost_code: '',
		status: '',
		task_notes: '',
		is_injury: false,
		total_working_hours: '',
		paused_duration: '0',
	});

	// Calculate metrics based on time cards
	const activeTimeCards = timeCards?.filter(card => !card.check_out).length || 0;
	const totalEmployees = new Set(timeCards?.map(card => card.creator?.id)).size || 0;
	const injuryReports = timeCards?.filter(card => card.is_injury).length || 0;

	// Pagination
	const totalPages = Math.ceil((timeCards?.length || 0) / ITEMS_PER_PAGE);
	const paginatedTimeCards = timeCards?.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
	};

	const handleSubmit = (status: string) => {
		setIsLoading(prev => ({ ...prev, [status]: true }));
		if (formData?.check_in) {
			router.put(
				`/people-management/time-cards/edit/${formData.id}`,
				{ ...formData, status },
				{
					onSuccess: () => {
						Toast.success(`Time card ${status?.replace(/_/g, ' ')} successfully.`);
						setOpen(false);
					},
					onError: error => {
						Toast.error(Object.values(error)[0] || 'Error updating time card.');
					},
					onFinish: () => {
						setIsLoading(prev => ({ ...prev, [status]: false }));
					},
				}
			);
		}
	};

	useEffect(() => {
		const timer = setInterval(() => setCurrentTime(new Date()), 1000);
		return () => clearInterval(timer);
	}, []);

	const formatTime = (dateString: string) => {
		return new Date(dateString).toLocaleTimeString('en-US', {
			hour: 'numeric',
			minute: '2-digit',
			hour12: true,
		});
	};

	const handleTimeCardClick = (time: TimeCardsInterface) => {
		setFormData(time);
		setOpen(true);
	};

	return (
		<>
			<div className='container mx-auto px-4 py-6'>
				{/* Metrics Section */}
				<div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-3'>
					<Card>
						<CardContent className='flex items-center p-6'>
							<div className='rounded-full bg-green-100 p-3'>
								<Timer className='h-6 w-6 text-green-600' />
							</div>
							<div className='ml-4'>
								<p className='text-sm font-medium text-gray-500'>Active Time Cards</p>
								<h3 className='mt-1 text-xl font-semibold text-gray-900'>{activeTimeCards}</h3>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className='flex items-center p-6'>
							<div className='rounded-full bg-blue-100 p-3'>
								<Users className='h-6 w-6 text-blue-600' />
							</div>
							<div className='ml-4'>
								<p className='text-sm font-medium text-gray-500'>Total Employees</p>
								<h3 className='mt-1 text-xl font-semibold text-gray-900'>{totalEmployees}</h3>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className='flex items-center p-6'>
							<div className='rounded-full bg-red-100 p-3'>
								<AlertCircle className='h-6 w-6 text-red-600' />
							</div>
							<div className='ml-4'>
								<p className='text-sm font-medium text-gray-500'>Injury Reports</p>
								<h3 className='mt-1 text-xl font-semibold text-gray-900'>{injuryReports}</h3>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Table Section */}
				<Card>
					<CardContent className='p-0'>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Employee</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Check In</TableHead>
									<TableHead>Check Out</TableHead>
									<TableHead>Duration</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{paginatedTimeCards?.map((time, index) => (
									<TableRow
										key={index}
										className='cursor-pointer hover:bg-muted/50'
										onClick={() => {
											setFormData(time);
											setOpen(!open);
										}}
									>
										<TableCell>
											<div className='flex items-center'>
												<div className='h-8 w-8 rounded-full bg-gray-100 p-1'>
													<UserIcon className='h-6 w-6 text-gray-600' />
												</div>
												<span className='ml-2 font-medium'>{time?.creator?.name}</span>
											</div>
										</TableCell>
										<TableCell>
											<div className='flex items-center'>
												<Building2 className='mr-1.5 h-4 w-4 text-gray-500' />
												<span>{time?.project?.project_name || 'No Project'}</span>
											</div>
										</TableCell>
										<TableCell>{formatTime(time.check_in)}</TableCell>
										<TableCell>{time.check_out ? formatTime(time.check_out) : '-'}</TableCell>
										<TableCell>
											{calculateElapsedTime(
												time?.check_in,
												time?.check_out,
												time?.paused_duration,
												currentTime?.toISOString()
											)}{' '}
											hrs
										</TableCell>
										<TableCell>
											<div
												className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
													time?.check_out ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
												}`}
											>
												{time?.status?.replace(/_/g, ' ')}
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>

				{/* Pagination */}
				{totalPages > 1 && (
					<div className='mt-4 flex items-center justify-between px-2'>
						<div className='text-sm text-muted-foreground'>
							Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
							{Math.min(currentPage * ITEMS_PER_PAGE, timeCards?.length || 0)} of {timeCards?.length} entries
						</div>
						<div className='flex items-center space-x-2'>
							<Button
								variant='outline'
								size='icon'
								className='h-8 w-8'
								onClick={() => setCurrentPage(currentPage - 1)}
								disabled={currentPage === 1}
							>
								<ChevronLeft className='h-4 w-4' />
								<span className='sr-only'>Previous page</span>
							</Button>
							<div className='flex items-center gap-2'>
								{Array.from({ length: totalPages }, (_, i) => i + 1)
									.filter(page => {
										const isFirstPage = page === 1;
										const isLastPage = page === totalPages;
										const isCurrentPage = page === currentPage;
										const isNearCurrent = Math.abs(page - currentPage) <= 1;
										return isFirstPage || isLastPage || isCurrentPage || isNearCurrent;
									})
									.map((page, index, array) => (
										<React.Fragment key={page}>
											{index > 0 && array[index - 1] !== page - 1 && <span className='text-muted-foreground'>...</span>}
											<Button
												variant={currentPage === page ? 'default' : 'outline'}
												size='icon'
												className='h-8 w-8'
												onClick={() => setCurrentPage(page)}
											>
												{page}
											</Button>
										</React.Fragment>
									))}
							</div>
							<Button
								variant='outline'
								size='icon'
								className='h-8 w-8'
								onClick={() => setCurrentPage(currentPage + 1)}
								disabled={currentPage === totalPages}
							>
								<ChevronRight className='h-4 w-4' />
								<span className='sr-only'>Next page</span>
							</Button>
						</div>
					</div>
				)}
			</div>

			<DrawerWrapperRight open={open} setOpen={setOpen} title={`Time Card: ${formData?.creator?.name}`}>
				<div className='flex h-full flex-col'>
					<div className='flex-1 overflow-y-auto px-4 py-6'>
						<TimeCardFormFields
							disabled={{ project_id: true, check_in: true, cost_code: true }}
							formData={formData}
							handleChange={handleChange}
							setFormData={setFormData}
							auth={auth}
						/>

						<div className='mt-6 rounded-lg border border-gray-200 bg-white p-6'>
							<h2 className='text-lg font-semibold text-gray-900'>Additional Information</h2>
							<div className='mt-4 space-y-6'>
								<div>
									<Label className='mb-2 block' htmlFor='injury'>
										Did you suffer an injury today? <span className='text-red-500'>*</span>
									</Label>
									<RadioGroup
										disabled={Boolean(formData?.check_out) || auth.user.permissions.includes('time_cards.read-only')}
										defaultValue={formData.is_injury ? 'yes' : 'no'}
										className='flex gap-4'
										onValueChange={value => {
											if (!auth.user.permissions.includes('time_cards.read-only')) {
												setFormData({
													...formData,
													is_injury: value === 'yes',
												});
											}
										}}
									>
										<div className='flex items-center gap-2'>
											<RadioGroupItem value='yes' id='yes' />
											<Label htmlFor='yes'>Yes</Label>
										</div>
										<div className='flex items-center gap-2'>
											<RadioGroupItem value='no' id='no' />
											<Label htmlFor='no'>No</Label>
										</div>
									</RadioGroup>
								</div>

								<div>
									<Label className='mb-2 block' htmlFor='task_notes'>
										Task Notes
									</Label>
									<Input
										className='w-full'
										type='text'
										id='task_notes'
										name='task_notes'
										disabled={Boolean(formData?.check_out) || auth.user.permissions.includes('time_cards.read-only')}
										value={formData?.task_notes || ''}
										onChange={handleChange}
										placeholder='Add your task notes here...'
									/>
								</div>
							</div>
						</div>
					</div>

					{formData?.status !== 'checked_out' && (
						<div className='border-t bg-white p-4'>
							{!auth.user.permissions.includes('time_cards.read-only') && (
								<div className='flex gap-3'>
									{formData?.status !== 'paused' ? (
										<Button
											disabled={isLoading.paused}
											onClick={() => handleSubmit('paused')}
											variant='secondary'
											className='flex-1'
										>
											{isLoading.paused ? (
												<>
													<Loader2 className='mr-2 h-4 w-4 animate-spin' /> Pausing...{' '}
												</>
											) : (
												<>
													<Pause className='mr-2 h-4 w-4' /> Pause
												</>
											)}
										</Button>
									) : (
										<Button
											disabled={isLoading.resumed}
											onClick={() => handleSubmit('resumed')}
											variant='secondary'
											className='flex-1'
										>
											{isLoading.resumed ? (
												<>
													<Loader2 className='mr-2 h-4 w-4 animate-spin' /> Resuming...{' '}
												</>
											) : (
												<>
													<PlayIcon className='mr-2 h-4 w-4' /> Resume
												</>
											)}
										</Button>
									)}

									<Button
										disabled={isLoading.checked_out || isLoading.paused || isLoading.resumed}
										onClick={() => handleSubmit('checked_out')}
										variant='destructive'
										className='flex-1'
									>
										{isLoading.checked_out ? (
											<>
												<Loader2 className='mr-2 h-4 w-4 animate-spin' /> Ending...{' '}
											</>
										) : (
											<>
												<CircleStop className='mr-2 h-4 w-4' /> End Day
											</>
										)}
									</Button>
								</div>
							)}
						</div>
					)}
				</div>
			</DrawerWrapperRight>
		</>
	);
}
