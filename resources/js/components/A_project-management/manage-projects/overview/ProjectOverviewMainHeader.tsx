import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
	MoreHorizontal,
	Calendar,
	Users,
	Settings,
	FileText,
	Share2,
	Archive,
	Trash2,
	ChevronLeft,
	Bell,
	ArrowBigLeft,
	ArrowLeft,
	PenLine,
} from 'lucide-react';
import { Link, router, usePage } from '@inertiajs/react';
import React from 'react';
import { Project } from '@/interface/projectmanagement.interface';

interface NavigationItem {
	label: string;
	href: string;
}

export default function ProjectOverviewMainHeader({ currentPath }: { currentPath: string }) {
	const { auth, project } = usePage().props as unknown as {
		project: Project;
		auth: {
			user: {
				permissions: string[];
			};
		};
	};

	const navigationItems: NavigationItem[] = [
		...(auth.user.permissions.includes('projects.overview.none')
			? []
			: [{ label: 'Overview', href: `/project-management/${project?.project_id}` }]),
		...(auth.user.permissions.includes('projects.dailylog.none')
			? []
			: [{ label: 'Daily Logs', href: `/project-management/${project?.project_id}/daily-logs` }]),
		...(auth.user.permissions.includes('projects.team.none')
			? []
			: [{ label: 'Team', href: `/project-management/${project?.project_id}/project-team` }]),
		// { label: 'Schedule', href: `/project-management/${project?.id}/schedule` },
		...(auth.user.permissions.includes('projects.document.none')
			? []
			: [{ label: 'Documents', href: `/project-management/${project?.project_id}/documents` }]),
		// { label: 'Analytics', href: `/project-management/${project?.id}/analytics` },
	];

	return (
		<div className='sticky top-16 z-30 bg-white'>
			{/* Project Info Header */}
			<div className='border-b bg-primary'>
				<div className='mx-auto'>
					<div className='px-8 py-3'>
						<div className='mb-2 flex items-center justify-between'>
							<div className='flex items-center gap-3'>
								<Link
									href='/project-management/all-projects'
									className='flex items-center gap-1 text-white hover:text-white'
								>
									<ArrowLeft className='h-4 w-4' />
									<span className='text-sm'>Projects</span>
								</Link>
								<span className='text-white'>/</span>
								<h1 className='text-lg font-medium text-white'>{project?.project_name}</h1>
								<Badge
									variant='outline'
									className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
										project?.status === 'completed'
											? 'border-green-500 bg-green-50 text-green-700 hover:bg-green-50'
											: project?.status === 'in-progress'
												? 'border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-50'
												: 'border-yellow-500 bg-yellow-50 text-yellow-700 hover:bg-yellow-50'
									}`}
								>
									{project?.status && project?.status?.replace(/_/g, ' ')}
								</Badge>
							</div>
							<div className='flex items-center gap-2'>
								{/* <Button variant='secondary' size='sm'>
									<Users className='mr-2 h-4 w-4' />
									Share
								</Button>
								<Button variant='secondary' size='sm'>
									<FileText className='mr-2 h-4 w-4' />
									Export
								</Button> */}
								<Button
									onClick={() => {
										router.get(route('edit-project', { id: project?.project_id }));
									}}
									variant='secondary'
									size='sm'
								>
									<PenLine className='h-4 w-4' />
									Edit
								</Button>
								{/* <DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button variant='outline' size='sm' className='text-white border-white hover:bg-primary-foreground/10'>
											<MoreHorizontal className='h-4 w-4' />
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent align='end' className='w-[200px]'>
										<DropdownMenuLabel className='text-gray-700'>Project Actions</DropdownMenuLabel>
										<DropdownMenuSeparator />
										<DropdownMenuItem className='text-gray-600 hover:bg-gray-50'>
											<Calendar className='mr-2 h-4 w-4' />
											View Timeline
										</DropdownMenuItem>
										<DropdownMenuItem className='text-gray-600 hover:bg-gray-50'>
											<FileText className='mr-2 h-4 w-4' />
											Edit Project Details
										</DropdownMenuItem>
										<DropdownMenuItem className='text-gray-600 hover:bg-gray-50'>
											<Users className='mr-2 h-4 w-4' />
											Manage Team Members
										</DropdownMenuItem>
										<DropdownMenuItem className='text-gray-600 hover:bg-gray-50'>
											<Bell className='mr-2 h-4 w-4' />
											Notification Settings
										</DropdownMenuItem>
										<DropdownMenuSeparator />
										<DropdownMenuItem className='text-yellow-600 hover:bg-yellow-50'>
											<Archive className='mr-2 h-4 w-4' />
											Archive Project
										</DropdownMenuItem>
										<DropdownMenuItem className='text-red-600 hover:bg-red-50'>
											<Trash2 className='mr-2 h-4 w-4' />
											Delete Project
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu> */}
							</div>
						</div>
						<div className='flex items-center justify-between'>
							<div className='flex items-center gap-6'>
								<div className='flex items-center gap-2 text-sm text-white'>
									<span className='font-medium'>ID:</span>
									<span>{project?.project_id}</span>
									<span>•</span>
									<span className='capitalize'>{project?.type}</span>
								</div>
								<div className='flex items-center gap-2 text-sm text-white'>
									<Users className='h-4 w-4' />
									<span className='font-medium'>{project?.customer?.name}</span>
									{/* <span>•</span> */}
									{/* <span>{`${project.project_location?.city}, ${project.project_location?.state}, ${project.project_location?.postal_code}`}</span> */}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Navigation Menu */}
			<div className='border-b bg-white'>
				<div className='mx-auto'>
					<nav className='flex items-center px-8'>
						{navigationItems.map(item => {
							const dailyLogTab =
								currentPath.endsWith('daily-logs-details') && item.label === 'Daily Logs';
							const activeTab = !dailyLogTab ? currentPath.endsWith(item.href) : dailyLogTab;
							return (
								<Link
									key={item.href}
									href={item.href}
									className={`border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
										activeTab
											? 'border-primary text-primary hover:text-primary'
											: 'text-muted-foreground hover:text-foreground'
									}`}
								>
									{item.label}
								</Link>
							);
						})}
					</nav>
				</div>
			</div>
		</div>
	);
}
