import React from 'react';
import { CalendarClock, Users } from 'lucide-react';
import PeopleOnSiteWLForm from '@/components/A_daily-logs/people/PeopleOnSiteWLForm';
import EmployeeTimeCardsWLList from '@/components/A_daily-logs/people/EmployeeTimeCardsWLList';
import NotesWLForm from '@/components/A_daily-logs/people/NotesWLForm';
import { DailyLog, Project } from '@/interface/projectmanagement.interface';
import { usePage } from '@inertiajs/react';

export default function PeopleWLMain() {
	const { project, dailyLogDetails } = usePage().props as unknown as {
		project: Project;
		dailyLogDetails?: DailyLog;
	};
	return (
		<div className='px-3'>
			<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2'>
				<div className='overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='px-5 py-4'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Users className='mr-3 mt-1 h-5 w-5' />
							People On Site
						</h3>
					</div>
					<PeopleOnSiteWLForm dailyLogDetails={dailyLogDetails} projectId={project?.id} />
				</div>

				<div className='overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='px-5 py-4'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Users className='mr-3 mt-1 h-5 w-5' />
							Notes
						</h3>
					</div>
					<NotesWLForm notesDetails={dailyLogDetails?.daily_log_condition} />
				</div>

				<div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='px-5 py-4'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<CalendarClock className='mr-3 mt-1 h-5 w-5' />
							Employee Time Cards
						</h3>
					</div>
					<EmployeeTimeCardsWLList timeCardDetails={dailyLogDetails?.timeCards || []} />
				</div>
			</div>
		</div>
	);
}
