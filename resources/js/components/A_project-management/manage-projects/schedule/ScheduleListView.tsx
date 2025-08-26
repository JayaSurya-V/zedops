import { Activity } from '@/interface/activity.interface';
import AppTable from '@/components/A_shared/AppTable';
import React from 'react';

const TABLE_HEADERS: { key: keyof Activity; label: string }[] = [
	{ key: 'activity_id', label: 'Activity ID' },
	{ key: 'activity_name', label: 'Activity Name' },
	{ key: 'original_duration', label: 'Original Duration' },
	{ key: 'bl1_start', label: 'BL1 Start' },
	{ key: 'bl1_finish', label: 'BL1 Finish' },
];

export default function ScheduleListView({ scheduleJSON }: { scheduleJSON: Activity[] }) {
	return (
		<div className='bg-white shadow sm:rounded-lg sm:px-6 lg:px-8'>
			<div className='flow-root'>
				<div className='-mx-4 -my-2 sm:-mx-6 lg:-mx-8'>
					<div className='inline-block min-w-full py-2 align-middle'>
						<div className='max-w-full overflow-auto'>
							<AppTable headers={TABLE_HEADERS} data={scheduleJSON} />
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
