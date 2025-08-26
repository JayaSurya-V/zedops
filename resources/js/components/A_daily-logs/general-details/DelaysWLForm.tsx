import React, { useEffect, useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { delayDetails } from '@/interface/projectmanagement.interface';
import { useDailyLogStore } from '@/stores';
import { usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';

export default function DelaysWLForm({ delayDetails }: { delayDetails?: delayDetails }) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const { setDailyLogData, dailyLogData, setEnableSaveAll } = useDailyLogStore();

	const [formData, setFormData] = useState({
		weather_delay: Boolean(delayDetails?.weather_delay),
		schedule_delay: Boolean(delayDetails?.schedule_delay),
		weather_delay_notes: delayDetails?.weather_delay_notes || '',
		schedule_delay_notes: delayDetails?.schedule_delay_notes || '',
	});

	const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData(prev => ({ ...prev, [name]: value }));
		setEnableSaveAll(true);
	};

	useEffect(() => {
		setDailyLogData({ ...dailyLogData, delayDetails: formData });
	}, [formData]);

	// Permissions check
	if (auth.user.permissions.includes('projects.dailylog.none')) {
		return null;
	}
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	return (
		<div className='border-t border-gray-200'>
			<dl className='divide-y divide-gray-100'>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Weather Delay</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<div className='flex items-center'>
							<Switch
								id='weather-delay'
								checked={formData.weather_delay}
								onCheckedChange={checked => {
									setEnableSaveAll(true);
									setFormData(prev => ({
										...prev,
										weather_delay: checked,
									}));
								}}
								disabled={isReadOnly}
							/>
							<input
								className={cn(
									'ml-2 w-full rounded-md px-3 text-sm text-gray-900 focus:outline-none focus:ring-0 border-none',
									(!formData.weather_delay || isReadOnly) && 'text-gray-400 disabled'
								)}
								id='weather_delay_notes'
								name='weather_delay_notes'
								type='text'
								value={formData.weather_delay_notes}
								onChange={handleOnChange}
								placeholder='Write Note, about Weather Delay'
								disabled={!formData.weather_delay || isReadOnly}
							/>
						</div>
					</dd>
				</div>

				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Schedule Delay</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<div className='flex items-center'>
							<Switch
								id='schedule-delay'
								checked={formData.schedule_delay}
								onCheckedChange={checked => {
									setEnableSaveAll(true);
									setFormData(prev => ({
										...prev,
										schedule_delay: checked,
									}));
								}}
								disabled={isReadOnly}
							/>
							<input
								className={cn(
									'ml-2 w-full rounded-md px-3 text-sm text-gray-900 focus:outline-none focus:ring-0 border-none',
									(!formData.schedule_delay || isReadOnly) && 'text-gray-400'
								)}
								id='schedule_delay_notes'
								name='schedule_delay_notes'
								type='text'
								value={formData.schedule_delay_notes}
								onChange={handleOnChange}
								placeholder='Write Note about Schedule Delay'
								aria-label='Schedule Delay Note'
								disabled={!formData.schedule_delay || isReadOnly}
							/>
						</div>
					</dd>
				</div>
			</dl>
		</div>
	);
}
