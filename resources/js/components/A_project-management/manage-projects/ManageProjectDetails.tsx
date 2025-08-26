import { router, usePage } from '@inertiajs/react';
import ProjectOverviewMain from '@/components/A_project-management/manage-projects/overview/ProjectOverviewMain';
import DailyLogMain from '@/components/A_project-management/manage-projects/daily-logs/DailyLogMain';
import ProjectTeamMain from '@/components/A_project-management/manage-projects/project-team/ProjectTeamMain';
import DocumentsMain from '@/components/A_project-management/manage-projects/documents/DocumentsMain';
import { Project, User, Role, GroupedUsers, DailyLog } from '@/interface/projectmanagement.interface';
import ProjectOverviewMainHeader from './overview/ProjectOverviewMainHeader';
import DailyLogSidebarMain from '@/components/A_daily-logs/DailyLogSidebarMain';
import { useQuickAccessStore } from '@/stores/quickAccessStore';
import React, { useEffect, useState } from 'react';
import {
	BadgeAlert,
	BookUser,
	BrickWall,
	FilesIcon,
	HardHat,
	ListTodo,
	ShieldAlert,
	Tractor,
	Users,
} from 'lucide-react';
import { Toast } from '@/utils/toast';
import GeneralDetailsMain from '@/components/A_daily-logs/general-details/GeneralDetailsMain';
import WorkLogsWLMain from '@/components/A_daily-logs/work-logs/WorkLogsWLMain';
import PeopleWLMain from '@/components/A_daily-logs/people/PeopleWLMain';
import MaterialsWLMain from '@/components/A_daily-logs/materials/MaterialsWLMain';
import EquipmentsWLMain from '@/components/A_daily-logs/equipments/EquipmentsWLMain';
import InspectionsWLMain from '@/components/A_daily-logs/inspection/InspectionsWLMain';
import IncidentsWLMain from '@/components/A_daily-logs/incidents/IncidentsWLMain';
import IssuesWLMain from '@/components/A_daily-logs/issues/IssuesWLMain';
import SurveysWLMain from '@/components/A_daily-logs/survey/SurveyWLMain';
import AttachmentsWLMain from '@/components/A_daily-logs/attachments/AttachmentsWLMain';
import { useDailyLogStore } from '@/stores';
import ExportDailyLogForm from '@/components/A_daily-logs/export/ExportDailyLogForm';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import DailyLogMetaHeader from './daily-logs/DailyLogMetaHeader';

export default function ManageProjectDetails() {
	const { project, users, roles, existingUser, dailyLogDetails } = usePage().props as unknown as {
		project: Project;
		users?: GroupedUsers | null;
		roles?: Role[] | null;
		existingUser?: User[] | null;
		dailyLogs?: DailyLog[] | null;
		dailyLogDetails?: DailyLog | null;
	};

	const DAILY_LOGS_MENU = [
		{
			name: 'General Details',
			icon: <BookUser size={16} />,
			component: <GeneralDetailsMain />,
		},
		{
			name: 'Work Logs',
			icon: <ListTodo size={16} />,
			component: <WorkLogsWLMain />,
		},
		{
			name: 'People',
			icon: <Users size={16} />,
			component: <PeopleWLMain />,
		},
		{
			name: 'Materials',
			icon: <BrickWall size={16} />,
			component: <MaterialsWLMain />,
		},
		{
			name: 'Equipments',
			icon: <Tractor size={16} />,
			component: <EquipmentsWLMain />,
		},
		// { name: 'Insights', icon: <Lightbulb size={16} />, component: <InsightsMain /> },
		{
			name: 'Inspection & Observation',
			icon: <ShieldAlert size={16} />,
			component: <InspectionsWLMain dailyLogId={dailyLogDetails?.id} projectId={dailyLogDetails?.project_id} />,
		},
		{
			name: 'Incidents',
			icon: <HardHat size={16} />,
			component: <IncidentsWLMain dailyLogId={dailyLogDetails?.id} />,
		},
		{
			name: 'Issues & Concerns',
			icon: <BadgeAlert size={16} />,
			component: <IssuesWLMain />,
		},
		{
			name: 'Survey',
			icon: <ListTodo size={16} />,
			component: <SurveysWLMain />,
		},
		{ name: 'Attachment', icon: <FilesIcon size={16} />, component: <AttachmentsWLMain /> },
	];

	const { url } = usePage();
	const { dailyLogStatus, setDailyLogStatus } = useQuickAccessStore();
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	const [selectedMenu, setSelectedMenu] = useState(DAILY_LOGS_MENU[0]);
	const [loadingLogId, setLoadingLogId] = useState(false);
	const [openExport, setOpenExport] = useState(false);
	const { dailyLogData, enableSaveAll, setEnableSaveAll } = useDailyLogStore();
	const [isOpen, setIsOpen] = useState(true);

	const handleSaving = () => {
		setLoadingLogId(true);
		router.post(
			`/project-management/${project?.id}/daily-logs/${dailyLogDetails?.id}/update-condition`,
			dailyLogData,
			{
				onSuccess: () => {
					Toast.formSuccess('updated successfully');
				},
				onError: error => {
					Toast.formError(Object.values(error)[0] || 'updated failed');
				},
				onFinish: () => {
					setEnableSaveAll(false);
					setLoadingLogId(false);
				},
			}
		);
	};

	const getCurrentRoute = (): string => {
		const path = url.split('/').pop() || '';
		const validRoutes: Record<string, string> = {
			overview: 'overview',
			'daily-logs': 'daily-logs',
			schedule: 'schedule',
			'project-team': 'project-team',
			documents: 'documents',
			analytics: 'analytics',
			'daily-logs-details': 'daily-logs-details',
		};
		return validRoutes[path] || 'overview';
	};

	const renderComponent = () => {
		const currentRoute = getCurrentRoute();
		switch (currentRoute) {
			case 'daily-logs':
				return <DailyLogMain />;
			case 'project-team':
				return users && roles && existingUser ? <ProjectTeamMain /> : null;
			case 'daily-logs-details':
				return <DailyLogSidebarMain dailyLogMenu={DAILY_LOGS_MENU} isOpen={isOpen} />;
			case 'documents':
				return <DocumentsMain />;
			case 'overview':
			default:
				return project ? <ProjectOverviewMain project={project} /> : null;
		}
	};

	useEffect(() => {
		if (dailyLogStatus) {
			setDailyLogStatus(false);
			router.get(`/project-management/${project?.project_id}/daily-logs`);
		}
	}, [dailyLogStatus]);

	return (
		<div className='flex flex-col bg-gray-50 min-h-screen'>
			<ProjectOverviewMainHeader currentPath={url} />

			{dailyLogDetails && (
				<DailyLogMetaHeader
					projectId={project?.project_id}
					isOpen={isOpen}
					setIsOpen={setIsOpen}
					createdAt={dailyLogDetails?.created_at}
					creatorName={dailyLogDetails?.creator?.name}
					selectedMenuName={selectedMenu.name}
					enableSaveAll={enableSaveAll}
					isReadOnly={isReadOnly}
					loadingLogId={loadingLogId}
					onSave={handleSaving}
					onExport={() => setOpenExport(true)}
					onBack={() => router.get(`/project-management/${project?.project_id}/daily-logs`)}
				>

				</DailyLogMetaHeader>
			)}

			<main className='flex-1'>
				{renderComponent()}
			</main>

			<DrawerWrapperRight open={openExport} setOpen={setOpenExport} title={'Export Daily Log Report'}>
				<ExportDailyLogForm
					projectId={project?.id}
					dailyLogId={dailyLogDetails?.id}
					setOpenDrawer={setIsOpen}
				/>
			</DrawerWrapperRight>
		</div>
	);
}
