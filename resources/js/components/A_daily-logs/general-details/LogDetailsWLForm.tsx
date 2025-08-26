import React, { useEffect, useState } from 'react';
import { DailyLogFormData } from '@/interface/daily-log-form.interface';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button, Input } from '@/components/ui';
import { CalendarIcon, ClockIcon, Cloud, Logs } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppTimePicker from '@/components/A_shared/AppTimePicker';
import { DailyLog } from '@/interface/projectmanagement.interface';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { usePage } from '@inertiajs/react';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

export default function LogDetailsWLForm({ dailyLogDetails }: { dailyLogDetails?: DailyLog }) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const { setDailyLogData, dailyLogData, setEnableSaveAll } = useDailyLogStore();
	const [formData, setFormData] = useState<DailyLogFormData>({
		id: dailyLogDetails?.id,
		project_id: dailyLogDetails?.project_id?.toString() || '',
		arrival_date: dailyLogDetails?.arrival_date || '',
		arrival_time: dailyLogDetails?.arrival_time || '12:00 AM',
		departure_time: dailyLogDetails?.departure_time || '12:00 AM',
		task_performed: dailyLogDetails?.task_performed || '',
	});
	const [date, setDate] = useState<Date | undefined>(
		dailyLogDetails?.arrival_date ? new Date(dailyLogDetails?.arrival_date) : new Date()
	);
	const handleTimeChange = (value: string, type: string, subType: 'hour' | 'minutes' | 'meridian') => {
		setEnableSaveAll(true);
		setFormData((prevData: any) => {
			const prevTimeParts = prevData[type]?.split(/[: ]/) || ['00', '00', 'AM'];
			const updatedTime = {
				hour: subType === 'hour' ? value : prevTimeParts[0],
				minutes: subType === 'minutes' ? value : prevTimeParts[1],
				meridian: subType === 'meridian' ? value : prevTimeParts[2],
			};

			return {
				...prevData,
				[type]: `${updatedTime.hour}:${updatedTime.minutes} ${updatedTime.meridian}`,
			};
		});
	};

	const setCurrentTime = (type: 'arrivalTime' | 'departureTime') => {
		const now = new Date();
		let currentHour = now.getHours();
		const currentMinutes = now.getMinutes().toString().padStart(2, '0');

		const isPM = currentHour >= 12;
		const formattedHour = (currentHour % 12 || 12).toString();
		const formattedMeridian = isPM ? 'PM' : 'AM';

		setFormData((prevData: DailyLogFormData) => ({
			...prevData,
			[type]: `${formattedHour}:${currentMinutes} ${formattedMeridian}`,
		}));
	};

	const handleDateSelect = (value: Date | undefined) => {
		setEnableSaveAll(true);
		setDate(value);
		setFormData((prevData: DailyLogFormData) => ({
			...prevData,
			arrival_date: value ? format(value, 'PPP') : '',
		}));
	};

	useEffect(() => {
		setDailyLogData({ ...dailyLogData, logDetails: formData });
	}, [formData]);

	// If user has no daily log permissions, return null
	if (auth.user.permissions.includes('projects.dailylog.none')) {
		return null;
	}

	// Check if user has read-only permissions
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	return (
		<div className='border-t border-gray-200'>
			<dl className='divide-y divide-gray-100'>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto justify-center text-sm font-medium text-gray-900'>Arrival Date</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<Popover>
							<PopoverTrigger asChild>
								<Button
									variant='link'
									className='h-0 rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0'
								>
									{formData?.arrival_date || 'Select date'}
									<CalendarIcon className='ml-2 h-4 w-4' />
								</Button>
							</PopoverTrigger>
							<PopoverContent className='w-auto p-0'>
								<Calendar disabled={true} mode='single' selected={date} onSelect={handleDateSelect} />
							</PopoverContent>
						</Popover>
					</dd>
				</div>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Arrival Time</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<AppTimePicker
							setEnableSaveAll={setEnableSaveAll}
							value={formData?.arrival_time}
							onTimeChange={handleTimeChange}
							type='arrival_time'
							setFormTime={setFormData}
							showSubmitButton={true}
							disable={isReadOnly}
						/>
					</dd>
				</div>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Departure Time</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<AppTimePicker
							setEnableSaveAll={setEnableSaveAll}
							value={formData?.departure_time}
							onTimeChange={handleTimeChange}
							type='departure_time'
							setFormTime={setFormData}
							showSubmitButton={true}
							disable={isReadOnly}
						/>
					</dd>
				</div>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Tasks Performed</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<AppTextAreaField
							label=''
							id='task_performed'
							name='task_performed'
							value={formData?.task_performed}
							placeholder='Log Tasks Performed'
							onChange={e => {
								setEnableSaveAll(true);
								setFormData(prev => ({ ...prev, task_performed: e.target.value }));
							}}
							aria-label='text'
							disabled={isReadOnly}
						/>
					</dd>
				</div>
			</dl>
		</div>
	);
}
