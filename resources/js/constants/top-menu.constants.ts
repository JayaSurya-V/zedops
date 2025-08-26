import {
	ClipboardList,
	DollarSign,
	Users,
	FileText,
	Briefcase,
	ScrollText,
	Calendar,
	UserPlus,
	Calculator,
	UserCog,
	Clock,
	FolderOpen,
	FileQuestion,
	FileCheck,
	ShieldAlert,
	HardHat,
	Wrench,
	MessageSquareShare,
	WalletCards,
	Workflow,
	ClipboardCheck,
	PackageIcon,
} from 'lucide-react';
import { router, usePage } from '@inertiajs/react';

interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

export const TOP_MENUS = (
	auth: Auth,
	selectedProject: { id: number | null; project_name: string; project_id: string }
) => [
	{
		title: 'Project Management',
		url: '#',
		isActive: true,
		icon: ClipboardList,
		items: [
			...(auth.user.permissions.includes('projects.none')
				? []
				: [
						{
							title: selectedProject.id ? 'Manage Project' : 'Manage Projects',
							url: selectedProject.id
								? `/projects/${selectedProject.project_id}`
								: '/project-management/all-projects',
							settingsUrl: '/project-management/all-projects',
							description: selectedProject.id ? 'Oversee selected project' : 'Oversee all projects',
							icon: Briefcase,
						},
					]),
			// {
			// 	title: 'Daily Logs',
			// 	url: '/project-management/daily-logs',
			// 	settingsUrl: '/project-management/daily-logs',
			// 	description: 'Record daily activities',
			// 	icon: ScrollText,
			// },
			{
				title: 'Schedule',
				url: '/schedule',
				settingsUrl: '/schedule',
				description: 'Plan project timeline',
				icon: Calendar,
			},
			{
				title: 'Tasks',
				url: '/tasks',
				settingsUrl: '/tasks',
				description: 'Manage project tasks',
				icon: FileCheck,
			},
			// {
			// 	title: 'Project Team',
			// 	url: '/project-management/project-team',
			// 	settingsUrl: '/project-management/project-team',
			// 	description: 'Add team members to the project',
			// 	icon: UserPlus,
			// },
			...(auth.user.permissions.includes('inspection.none')
				? []
				: [
						{
							title: 'Inspection & Observation',
							url: '/project-management/inspections',
							settingsUrl: '/project-management/inspections',
							description: 'Inspection data and reports',
							icon: ShieldAlert,
						},
					]),
			...(auth.user.permissions.includes('incident.none')
				? []
				: [
						{
							title: 'Incidents',
							url: '/project-management/incidents',
							settingsUrl: '/project-management/incidents',
							description: 'Incident data and reports',
							icon: HardHat,
						},
					]),
		],
	},
	// {
	// 	title: 'Financials',
	// 	url: '#',
	// 	isActive: true,
	// 	icon: DollarSign,
	// 	items: [
	// 		{
	// 			title: 'Estimations',
	// 			url: '#',
	// 			settingsUrl: '#',
	// 			description: 'Project cost estimates',
	// 			icon: Calculator,
	// 		},
	// 	],
	// },
	{
		title: 'People',
		url: '#',
		isActive: true,
		icon: Users,
		items: [
			...(auth.user.permissions.includes('directory.none')
				? []
				: [
						{
							title: 'Directory',
							url: '/people-management/directory-list/users',
							settingsUrl: '/settings/modules/directory',
							description: 'Manage contacts',
							icon: Users,
						},
					]),
			...(auth.user.permissions.includes('permissions.none')
				? []
				: [
						{
							title: 'Roles & Permissions',
							url: '/people-management/roles-permissions-list',
							settingsUrl: '/people-management/roles-permissions-list',
							description: 'Manage roles & permissions',
							icon: UserCog,
						},
					]),
			...(auth.user.permissions.includes('time_cards.none')
				? []
				: [
						{
							title: 'Time Cards',
							url: '/people-management/time-cards',
							settingsUrl: '/people-management/time-cards',
							description: 'Track employee hours',
							icon: Clock,
						},
					]),
		],
	},
	{
		title: 'Requests',
		url: '#',
		isActive: true,
		icon: FileText,
		items: [
			{
				title: 'Material Requests',
				url: '/material-request',
				settingsUrl: '/material-correspondence',
				description: 'Manage Material Requests',
				icon: ClipboardList,
			},
			{
				title: 'Transfer Requests',
				url: '/transfer-request',
				settingsUrl: '/transfer-correspondence',
				description: 'Manage Transfer Requests',
				icon: ClipboardList,
			},
			{
				title: 'Purchase Requests',
				url: '/purchase-request',
				settingsUrl: '/purchase-correspondence',
				description: 'Manage Purchase Requests',
				icon: ClipboardList,
			},
		],
	},
	{
		title: 'Supply Chain',
		url: '#',
		isActive: true,
		icon: FileText,
		items: [
			...(auth.user.permissions.includes('request_dashboard.none')
				? []
				: [
						{
							title: 'Correspondence',
							url: '/supply-chain/requests',
							settingsUrl: '/settings/correspondence',
							description: 'Request data and reports',
							icon: MessageSquareShare,
						},
					]),
			{
				title: 'Workflows',
				url: '/workflow',
				settingsUrl: '/workflow',
				description: 'Manage workflows',
				icon: Workflow,
			},
			{
				title: 'Procurements',
				url: '/supply-chain/procurements',
				settingsUrl: '/settings/procurements',
				description: 'Manage procurements',
				icon: ClipboardCheck,
			},
			{
				title: 'Purchase Orders',
				url: '/settings/purchase-orders',
				settingsUrl: '/settings/purchase-orders',
				description: 'Manage purchase orders',
				icon: WalletCards,
			},
			{
				title: 'Inventory',
				url: '/inventory',
				settingsUrl: '/inventory',
				description: 'Manage Inventory Stocks',
				icon: PackageIcon,
			},
			{
				title: 'Material Tracking',
				url: '/material-tracking',
				settingsUrl: '/material-tracking',
				description: 'Manage Material Tracking',
				icon: PackageIcon,
			},
		],
	},
	// {
	// 	title: 'Documents',
	// 	url: '#',
	// 	isActive: true,
	// 	icon: FileText,
	// 	items: [
	// 		{
	// 			title: 'Files & Photos',
	// 			url: '/document',
	// 			settingsUrl: '#',
	// 			description: 'Store project files',
	// 			icon: FolderOpen,
	// 		},
	// 		{
	// 			title: 'RFI',
	// 			url: '#',
	// 			settingsUrl: '#',
	// 			description: 'Request for information',
	// 			icon: FileQuestion,
	// 		},
	// 		{
	// 			title: 'Submittals',
	// 			url: '#',
	// 			settingsUrl: '#',
	// 			description: 'Submit project docs',
	// 			icon: FileCheck,
	// 		},
	// 	],
	// },
];
