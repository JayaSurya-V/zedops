import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WEATHER_CONDITIONS } from '@/constants/waether-conditions.constants';
import { DailyLogWeatherFormData } from '@/interface/daily-log-form.interface';
import { weatherDetails } from '@/interface/projectmanagement.interface';
import { useDailyLogStore } from '@/stores';
import { usePage } from '@inertiajs/react';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

export default function WeatherDetailsWLForm({ weatherDetails }: { weatherDetails?: weatherDetails }) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const { setDailyLogData, dailyLogData, setEnableSaveAll } = useDailyLogStore();
	const [formData, setFormData] = useState<DailyLogWeatherFormData>({
		id: weatherDetails?.id,
		temperature: weatherDetails?.temperature,
		conditions: weatherDetails?.conditions,
		weather_notes: weatherDetails?.weather_notes,
	});

	// If user has no daily log permissions, return null
	if (auth.user.permissions.includes('projects.dailylog.none')) {
		return null;
	}

	// Check if user has read-only permissions
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormData(prev => ({ ...prev, [name]: value }));
		setEnableSaveAll(true);
	};

	useEffect(() => {
		setDailyLogData({ ...dailyLogData, weatherDetails: formData });
	}, [formData]);

	return (
		<div className='border-t border-gray-200'>
			<dl className='divide-y divide-gray-100'>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Temperature</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2'>
						<input
							className='h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0'
							id='temperature'
							name='temperature'
							type='text'
							value={formData.temperature}
							onChange={handleChange}
							placeholder='Enter Temperature'
							aria-label='text'
							disabled={isReadOnly}
						/>
					</dd>
				</div>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Condition</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<Select
							value={formData.conditions}
							onValueChange={value => {
								const syntheticEvent = {
									target: {
										name: 'conditions',
										value: value,
									} as HTMLInputElement,
								} as React.ChangeEvent<HTMLInputElement>;
								handleChange(syntheticEvent);
							}}
							disabled={isReadOnly}
						>
							<SelectTrigger className='mt-0.5 h-0 w-full border-none bg-transparent px-3 py-2 text-sm text-gray-600 shadow-none focus:outline-none focus:ring-0 focus:ring-offset-0'>
								<SelectValue placeholder='Select a weather condition' />
							</SelectTrigger>
							<SelectContent>
								<SelectGroup>
									{WEATHER_CONDITIONS.map(weather => (
										<SelectItem value={weather.name}>{weather.name}</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</dd>
				</div>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Weather Note</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<AppTextAreaField
							label=''
							id='weather_notes'
							name='weather_notes'
							value={formData.weather_notes}
							onChange={handleChange}
							placeholder='Enter Weather Note'
							aria-label='text'
							disabled={isReadOnly}
						/>
					</dd>
				</div>
			</dl>
		</div>
	);
}
