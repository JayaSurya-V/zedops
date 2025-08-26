import React, { useState, useEffect } from 'react';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import SelectContactsWLList from '@/components/A_daily-logs/people/SelectContactsWLList';
import { EMPLOYEES } from '@/constants/employees.constants';
import { DailyLog } from '@/interface/projectmanagement.interface';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { usePage } from '@inertiajs/react';

interface Person {
	id: number;
	first_name?: string;
	last_name?: string;
	email?: string;
}

export default function PeopleOnSiteWLForm({
	dailyLogDetails,
	projectId,
}: {
	dailyLogDetails?: DailyLog;
	projectId: string | number;
}) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const [open, setOpen] = useState<boolean>(false);
	const { peopleOnsite, setPeopleOnsite } = useDailyLogStore() as unknown as {
		peopleOnsite: { [key: number | string]: Person[] };
		setPeopleOnsite: (peopleOnsite: { [key: number]: Person[] }) => void;
	};

	// Add permission checks
	const hasNoAccess = auth.user.permissions.includes('projects.dailylog.none');
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	// Combine dailyLogDetails.peoples with peopleOnsite from the store
	const dailyLogId: number | string = dailyLogDetails?.id || '';
	const displayPeople = React.useMemo(() => {
		// If we have new people from the store, use them

		if (peopleOnsite && peopleOnsite[dailyLogId] && peopleOnsite[dailyLogId].length > 0) {
			return peopleOnsite[dailyLogId];
		}
		setPeopleOnsite({ ...peopleOnsite, [dailyLogId]: dailyLogDetails?.peoples || [] });
		// Otherwise, use the existing people from dailyLogDetails
		return dailyLogDetails?.peoples || [];
	}, [dailyLogDetails?.peoples, peopleOnsite[dailyLogId]]);

	if (hasNoAccess) {
		return null;
	}

	return (
		<div className='border-t border-gray-200'>
			<dl className='divide-y divide-gray-100'>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Employee On Site</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<div className='flex items-center'>
							<div
								className={`ml-2 h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-400 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 ${
									!isReadOnly ? 'cursor-pointer' : 'cursor-not-allowed'
								}`}
								aria-label='text'
								onClick={() => !isReadOnly && setOpen(true)}
							>
								{isReadOnly ? 'View Employees' : 'Select / View Employees..'}
							</div>
						</div>
					</dd>
				</div>

				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Employees</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<div className='flex items-center'>
							<div
								className='ml-2 flex h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0'
								aria-label='text'
							>
								{displayPeople && displayPeople.length > 0 ? (
									<>
										{displayPeople.slice(0, 2).map((employee: Person, index: number) => (
											<div key={employee.id} className='flex'>
												<div>
													{employee?.first_name} {employee?.last_name}
												</div>
												{index < Math.min(displayPeople.length - 1, 1) && (
													<span>&nbsp;&nbsp;•&nbsp;&nbsp;</span>
												)}
											</div>
										))}
										{displayPeople.length > 2 && (
											<span>&nbsp;+ {displayPeople.length - 2} more</span>
										)}
									</>
								) : (
									<span className='text-gray-400'>No employees selected</span>
								)}
							</div>
						</div>
					</dd>
				</div>
			</dl>
			{!isReadOnly && (
				<DrawerWrapperRight
					open={open}
					setOpen={setOpen}
					title='Select Contacts'
					children={
						<SelectContactsWLList
							existingUserIds={peopleOnsite[dailyLogId]?.map(person => person.id)}
							dailyLogId={dailyLogId}
							projectId={projectId}
							setOpen={setOpen}
							type='people_onsite'
						/>
					}
				/>
			)}
		</div>
	);
}
