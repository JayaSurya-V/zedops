import React, { useEffect } from 'react';
import InspectionsWLList from '@/components/A_daily-logs/inspection/InspectionsWLList';
import { Plus, ShieldAlert, Tractor } from 'lucide-react';
import { Button } from '@/components/ui';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import IssuesWLList from '@/components/A_daily-logs/issues/IssuesWLList';
import IssueWLForm from '@/components/A_daily-logs/issues/IssueWLForm';
import { DailyLog, Project, Issue } from '@/interface/projectmanagement.interface';
import axios from 'axios';
import { usePage } from '@inertiajs/react';

export default function IssuesWLMain() {
	const { project, dailyLogDetails } = usePage().props as unknown as {
		project: Project;
		dailyLogDetails?: DailyLog;
	};
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const [openIssueDrawer, setOpenIssueDrawer] = React.useState(false);
	const [issues, setIssues] = React.useState<Issue[]>([]);
	const [refresh, setRefresh] = React.useState(false);
	const [isLoading, setIsLoading] = React.useState(true);

	// Add permission checks
	const hasNoAccess = auth.user.permissions.includes('projects.dailylog.none');
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	useEffect(() => {
		const getIssues = async () => {
			const issuesData = await axios.get(
				`/project-management/issues-and-concerns?logId=${dailyLogDetails?.id}&projectId=${project?.id}`
			);
			if (issuesData.data) {
				setIssues(issuesData?.data?.issues);
			}
			setIsLoading(false);
		};
		getIssues();
	}, [refresh]);

	if (hasNoAccess) {
		return null;
	}

	return (
		<div className='px-3'>
			<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2'>
				<div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<ShieldAlert className='mr-3 mt-1 h-5 w-5' />
							Issues & Concerns
						</h3>
						{!isReadOnly && (
							<div className='ml-auto'>
								<Button variant={'default'} onClick={() => setOpenIssueDrawer(true)}>
									<Plus />
									Add
								</Button>
							</div>
						)}
					</div>
					<IssuesWLList setRefresh={setRefresh} issues={issues} isReadOnly={isReadOnly} isLoading={isLoading} />
				</div>
			</div>

			{!isReadOnly && (
				<DrawerWrapperRight
					open={openIssueDrawer}
					setOpen={setOpenIssueDrawer}
					title='Add Issue'
					children={
						<IssueWLForm
							setOpen={setOpenIssueDrawer}
							setRefresh={setRefresh}
							project={project}
							dailyLogDetails={dailyLogDetails}
						/>
					}
				/>
			)}
		</div>
	);
}
