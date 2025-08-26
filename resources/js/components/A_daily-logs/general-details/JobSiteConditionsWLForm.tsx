import React, { useEffect } from 'react';
import { Input } from '@/components/ui';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WEATHER_CONDITIONS } from '@/constants/waether-conditions.constants';
import { DailyLogCondition } from '@/interface/projectmanagement.interface';
import { useDailyLogStore } from '@/stores';
import { usePage } from '@inertiajs/react';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

const JOB_SITE_CONDITION = [
	{ key: 'poor', name: 'Poor' },
	{ key: 'fair', name: 'Fair' },
	{ key: 'good', name: 'Good' },
];

export default function JobSiteConditionsWLForm({
	jobSiteConditionDetails,
}: {
	jobSiteConditionDetails?: DailyLogCondition;
}) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const { setDailyLogData, dailyLogData, setEnableSaveAll } = useDailyLogStore();
	const [formData, setFormData] = React.useState({
		site_name: jobSiteConditionDetails?.site_name || '',
		site_condition: jobSiteConditionDetails?.site_condition || '',
		site_condition_notes: jobSiteConditionDetails?.site_condition_notes || '',
	});

	useEffect(() => {
		setDailyLogData({ ...dailyLogData, jobSiteCondition: formData });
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
					<dt className='my-auto text-sm font-medium text-gray-900'>Site Name</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<input
							className='h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0'
							id='site_name'
							name='site_name'
							type='text'
							value={formData?.site_name}
							onChange={e => {
								setEnableSaveAll(true);
								setFormData(prev => ({ ...prev, site_name: e.target.value }));
							}}
							placeholder='Enter Job Site Name..'
							aria-label='text'
							disabled={isReadOnly}
						/>
					</dd>
				</div>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Site Condition</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<Select
							value={formData?.site_condition}
							onValueChange={value => {
								setFormData(prev => ({ ...prev, site_condition: value }));
								setEnableSaveAll(true);
							}}
							disabled={isReadOnly}
						>
							<SelectTrigger className='mt-0.5 h-0 w-full border-none bg-transparent px-3 py-2 text-sm text-gray-600 shadow-none focus:outline-none focus:ring-0 focus:ring-offset-0'>
								<SelectValue placeholder='Select a job site condition' />
							</SelectTrigger>
							<SelectContent>
								<SelectGroup>
									{JOB_SITE_CONDITION.map(condition => (
										<SelectItem key={condition.key} value={condition.name}>
											{condition.name}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</dd>
				</div>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Site Condition Notes</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<AppTextAreaField
							label=''
							id='site_condition_notes'
							name='site_condition_notes'
							value={formData?.site_condition_notes}
							onChange={e => {
								setEnableSaveAll(true);
								setFormData(prev => ({ ...prev, site_condition_notes: e.target.value }));
							}}
							placeholder='Write Notes, if any'
							aria-label='text'
							disabled={isReadOnly}
						/>
					</dd>
				</div>
			</dl>
		</div>
	);
}
