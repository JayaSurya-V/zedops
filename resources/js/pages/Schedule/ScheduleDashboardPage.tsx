import _app from '@/pages/_app';
import React, { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import ExcelSheetViewer from '@/components/schedule/ExcelSheetViewer';
import GanttChart from '@/components/schedule/GanttChart';
import { projectData } from '@/lib/projectData';

export default function ScheduleDashboardPage() {

	return (
		<>
			<Head title='Schedule Dashboard' />
			{/*<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Schedule Dashboard</h2>
						<p className='text-muted-foreground'>Manage all your schedules</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<div className='flex w-full flex-col'>
						<div className=''>
							<ExcelSheetViewer />
						</div>
					</div>
				</div>
			</div>*/}

			<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Schedule Dashboard</h2>
						<p className='text-muted-foreground'>Manage all your schedules</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<GanttChart data={projectData} />
				</div>
			</div>
		</>
	);
}

ScheduleDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
