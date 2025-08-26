import React, { useState } from 'react';
import { Cloud, Logs, MapPin, Timer, TriangleAlert } from 'lucide-react';
import LogDetailsWLForm from '@/components/A_daily-logs/general-details/LogDetailsWLForm';
import WeatherDetailsWLForm from '@/components/A_daily-logs/general-details/WeatherDetailsWLForm';
import JobSiteConditionsWLForm from '@/components/A_daily-logs/general-details/JobSiteConditionsWLForm';
import DelaysWLForm from '@/components/A_daily-logs/general-details/DelaysWLForm';
import IncidentAccidentsWLList from '@/components/A_daily-logs/general-details/IncidentAccidentsWLList';
import { DailyLog } from '@/interface/projectmanagement.interface';
import { usePage } from '@inertiajs/react';

export default function GeneralDetailsMain() {
	const { dailyLogDetails } = usePage().props as unknown as {
		dailyLogDetails?: DailyLog;
	};
	return (
		<div className='px-3'>
			<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2'>
				{/* Log Details */}
				<div className='overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='px-5 py-4'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Logs className='mr-3 mt-1 h-5 w-5' />
							Log Details
						</h3>
					</div>
					<LogDetailsWLForm dailyLogDetails={dailyLogDetails} />
				</div>

				{/* Other Components */}
				<div className='overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='px-5 py-4'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Cloud className='mr-3 mt-1 h-5 w-5' />
							Weather Details
						</h3>
					</div>
					<WeatherDetailsWLForm weatherDetails={dailyLogDetails?.daily_log_condition} />
				</div>

				{/*<div className='overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='px-5 py-4'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<MapPin className='mr-3 mt-1 h-5 w-5' />
							Job Site Condition
						</h3>
					</div>
					<JobSiteConditionsWLForm jobSiteConditionDetails={dailyLogDetails?.daily_log_condition} />
				</div>*/}

				<div className='overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='px-5 py-4'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Timer className='mr-3 mt-1 h-5 w-5' />
							Delays
						</h3>
					</div>
					<DelaysWLForm delayDetails={dailyLogDetails?.daily_log_condition} />
				</div>

				{/* <div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='px-5 py-4'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<TriangleAlert className='mr-3 mt-1 h-5 w-5' />
							Incidents & Accidents
						</h3>
					</div>
					<IncidentAccidentsWLList />
				</div> */}
			</div>
		</div>
	);
}
