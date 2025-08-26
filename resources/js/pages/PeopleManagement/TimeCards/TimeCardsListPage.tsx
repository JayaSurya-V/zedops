import React, { useState, useEffect } from 'react';
import { Play, Plus, Search, CalendarIcon, X, RotateCcw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import _app from '@/pages/_app';
import TimeCardListView from '@/components/A_people-management/time-card/TimeCardListView';
import { TimeCardsInterface } from '@/interface/time-cards.interface';
import TimeCardFormFields from '@/components/A_people-management/time-card/TimeCardFormFields';
import { Head, router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import debounce from 'lodash/debounce';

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

export default function TimeCardsListPage({ timeCards, auth }: { timeCards: TimeCardsInterface[]; auth: Auth }) {
	// If user has no time card permissions, return null
	if (auth.user.permissions.includes('time_cards.none')) {
		return null;
	}

	// Check if user has read-only permissions
	const isReadOnly = auth.user.permissions.includes('time_cards.read-only');

	const [open, setOpen] = useState<boolean>(false);
	const [creating, setCreating] = useState<boolean>(false);
	const [searchQuery, setSearchQuery] = useState('');
	const [date, setDate] = useState<DateRange | undefined>({
		from: new Date(),
		to: new Date(),
	});
	const [formData, setFormData] = useState({
		project_id: '',
		check_in: '',
		cost_code: '',
	});

	// Debounced search function
	const debouncedSearch = debounce((query: string, dateRange: DateRange | undefined) => {
		router.get(
			'/people-management/time-cards',
			{
				search: query,
				from_date: dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : undefined,
				to_date: dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined,
			},
			{
				preserveState: true,
				preserveScroll: true,
			}
		);
	}, 300);

	// Handle search and date changes
	useEffect(() => {
		debouncedSearch(searchQuery, date);
		return () => {
			debouncedSearch.cancel();
		};
	}, [searchQuery, date]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
	};

	const handleSubmit = () => {
		setCreating(true);
		router.post('/people-management/time-cards/create', formData, {
			onSuccess: () => {
				setOpen(false);
				Toast.success('Time card created successfully');
			},
			onError: error => {
				Toast.error(Object.values(error)[0] || 'Error creating time card');
			},
			onFinish: () => {
				setCreating(false);
			},
		});
	};

	const clearSearch = () => {
		setSearchQuery('');
	};

	const resetDate = () => {
		setDate({
			from: new Date(),
			to: new Date(),
		});
	};

	return (
		<>
			<Head title='Time Cards' />
			<div className='flex min-h-screen flex-col bg-gray-50'>
				<div className='border-b bg-white'>
					<div className='container mx-auto px-4 py-6'>
						<div className='flex items-center justify-between'>
							<div>
								<h1 className='text-2xl font-bold text-gray-900'>Time Cards</h1>
								<p className='mt-1 text-sm text-gray-600'>Track and manage employee time records efficiently</p>
							</div>
							{!isReadOnly && (
								<Button variant='default' size='lg' className='flex items-center gap-2' onClick={() => setOpen(!open)}>
									<Plus className='h-5 w-5' />
									New Time Card
								</Button>
							)}
						</div>

						<div className='mt-6 flex items-center justify-between gap-4'>
							<div className='relative w-1/2'>
								<Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
								<Input
									type='text'
									placeholder='Search by employee name or project...'
									value={searchQuery}
									onChange={e => setSearchQuery(e.target.value)}
									className='w-full pl-10 pr-10'
								/>
								{searchQuery && (
									<button
										onClick={clearSearch}
										className='absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-400 hover:text-gray-600'
									>
										<X className='h-4 w-4' />
									</button>
								)}
							</div>

							<div className='flex items-center gap-2'>
								<Popover>
									<PopoverTrigger asChild>
										<Button
											variant='outline'
											className={cn('w-[300px] justify-start text-left font-normal', !date && 'text-muted-foreground')}
										>
											<CalendarIcon className='mr-2 h-4 w-4' />
											{date?.from ? (
												date.to ? (
													<>
														{format(date.from, 'LLL dd, y')} - {format(date.to, 'LLL dd, y')}
													</>
												) : (
													format(date.from, 'LLL dd, y')
												)
											) : (
												<span>Pick a date range</span>
											)}
										</Button>
									</PopoverTrigger>
									<PopoverContent className='w-auto p-0' align='end'>
										<Calendar
											initialFocus
											mode='range'
											defaultMonth={date?.from}
											selected={date}
											onSelect={setDate}
											numberOfMonths={2}
										/>
									</PopoverContent>
								</Popover>
								<Button
									variant='outline'
									size='icon'
									onClick={resetDate}
									className='h-10 w-10'
									title='Reset date filter'
								>
									<RotateCcw className='h-4 w-4' />
								</Button>
							</div>
						</div>
					</div>
				</div>

				<TimeCardListView timeCards={timeCards} />

				{!isReadOnly && (
					<DrawerWrapperRight open={open} setOpen={setOpen} title='Create Time Card'>
						<div className='flex h-full flex-col'>
							<div className='flex-1 overflow-y-auto px-4 py-6'>
								<TimeCardFormFields
									formData={formData}
									handleChange={handleChange}
									setFormData={setFormData}
									disabled={{ project_id: false, check_in: true, cost_code: false }}
									auth={auth}
								/>
							</div>

							<div className='border-t bg-white p-4'>
								<Button onClick={handleSubmit} className='w-full' disabled={creating}>
									{creating ? <Loader2 className='mr-2 h-4 w-4 animate-spin' /> : <Play className='mr-2 h-4 w-4' />}
									Start Time Card
								</Button>
							</div>
						</div>
					</DrawerWrapperRight>
				)}
			</div>
		</>
	);
}

TimeCardsListPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
