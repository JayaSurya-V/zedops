import React, { useEffect, useState } from 'react';
import { ListTodo, Plus, ShieldAlert, Tractor } from 'lucide-react';
import { Button } from '@/components/ui';
import WorkLogsWLList from '@/components/A_daily-logs/work-logs/WorkLogsWLList';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import WorkLogWLForm from '@/components/A_daily-logs/work-logs/WorkLogWLForm';
import axios from 'axios';
import { usePage } from '@inertiajs/react';

export default function WorkLogsWLMain() {
	const [openWorkLogDrawer, setOpenWorkLogDrawer] = React.useState(false);
	const [workLogs, setWorkLogs] = React.useState([]);
	const [refresh, setRefresh] = React.useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const { project, dailyLogDetails, auth } = usePage().props as unknown as {
		project: { id: number };
		dailyLogDetails: { id: number };
		auth: {
			user: {
				permissions: string[];
			};
		};
	};

	useEffect(() => {
		const fetchWorkLogs = async () => {
			try {
				const response = await axios.get(
					route('work-log', { project_id: project.id, daily_log_id: dailyLogDetails.id })
				);
				if (response.data && response.data.workLogs) {
					setWorkLogs(response.data.workLogs);
					setIsLoading(false);
				}
			} catch (error) {
				console.error('Error fetching work logs:', error);
							}
		};
		fetchWorkLogs();
	}, [refresh]);

	return (
		<div className='px-3'>
			<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2'>
				<div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<ListTodo className='mr-3 mt-1 h-5 w-5' />
							Work Logs
						</h3>
						{!auth.user.permissions.includes('projects.dailylog.none') &&
							!auth.user.permissions.includes('projects.dailylog.read-only') && (
								<div className='ml-auto'>
									<Button variant={'default'} onClick={() => setOpenWorkLogDrawer(true)}>
										<Plus />
										Add
									</Button>
								</div>
							)}
					</div>
					<WorkLogsWLList setRefresh={setRefresh} workLogs={workLogs} isLoading={isLoading} />
				</div>
			</div>

			<DrawerWrapperRight
				open={openWorkLogDrawer}
				setOpen={setOpenWorkLogDrawer}
				title='Add WorkLog'
				children={<WorkLogWLForm setRefresh={setRefresh} setOpen={setOpenWorkLogDrawer} />}
			/>
		</div>
	);
}
