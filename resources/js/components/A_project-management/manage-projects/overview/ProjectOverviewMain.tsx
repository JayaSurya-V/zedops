import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Clock,
	Users2,
	AlertCircle,
	CheckCircle,
	XCircle,
	CalendarDays,
	Timer,
	Download,
	Users,
	ArrowUpRight,
	HardHat,
	AlertTriangle,
	ArrowDownRight,
} from 'lucide-react';
import ProjectOverviewStats from '@/components/A_project-management/manage-projects/overview/ProjectOverviewStats';
import { router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';

interface SiteTeam {
	id: number;
	user: {
		id: number;
		name: string;
		roles: {
			id: number;
			name: string;
		}[];
	};
}

interface WorkLog {
	activity_name: string;
}

export default function ProjectOverviewMain({ project }: { project: any }) {
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				permissions: string[];
			};
		};
	};
	const [projectAnalytics, setProjectAnalytics] = useState<{
		total_users: number;
		total_incidents: number;
		total_issue_and_concerns: number;
		total_hours_worked: number;
		site_team: SiteTeam[];
		work_logs: WorkLog[];
		total_daily_logs: number;
	}>({
		total_users: 0,
		total_incidents: 0,
		total_issue_and_concerns: 0,
		total_hours_worked: 0,
		site_team: [],
		work_logs: [],
		total_daily_logs: 0,
	});
	const fetchProjectAnalytics = async () => {
		const response = await axios.get(route('project-level-analytics', { id: project?.id }));
		setProjectAnalytics(response.data.projectAnalytics);
	};
	useEffect(() => {
		fetchProjectAnalytics();
	}, []);

	if (auth.user.permissions.includes('projects.overview.none')) {
		return (
			<div className='space-y-6 bg-gray-50 p-6 text-center capitalize text-gray-500'>
				Don't have permission to view this overview page
			</div>
		);
	}

	return (
		<div className='space-y-6 bg-gray-50 p-6 capitalize'>
			{/* <ProjectOverviewStats /> */}
			<div className='grid gap-4 md:grid-cols-3 lg:grid-cols-5'>
				<Card className='transition-shadow hover:shadow-lg'>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Total Users</CardTitle>
						<Users className='h-4 w-4 text-primary' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>{projectAnalytics.total_users}</div>
						<div className='mt-1 flex items-center text-xs font-medium text-accent'>Active members</div>
					</CardContent>
				</Card>

				<Card className='transition-shadow hover:shadow-lg'>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Total Daily Logs</CardTitle>
						<CalendarDays className='h-4 w-4 text-primary' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>{projectAnalytics.total_daily_logs}</div>
						<div className='mt-1 flex items-center text-xs font-medium text-accent'>Total Daily Logs</div>
					</CardContent>
				</Card>

				<Card className='transition-shadow hover:shadow-lg'>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Incidents</CardTitle>
						<HardHat className='h-4 w-4 text-primary' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>{projectAnalytics.total_incidents}</div>
						<div className='mt-1 flex items-center text-xs font-medium text-accent'>Incidents Occurred</div>
					</CardContent>
				</Card>

				<Card className='transition-shadow hover:shadow-lg'>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Issue Raised</CardTitle>
						<AlertTriangle className='h-4 w-4 text-primary' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>{projectAnalytics?.total_issue_and_concerns}</div>
						<div className='mt-1 flex items-center text-xs font-medium text-accent'>
							Over all issue&concerns
						</div>
					</CardContent>
				</Card>

				<Card className='transition-shadow hover:shadow-lg'>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Hours Worked</CardTitle>
						<Clock className='h-4 w-4 text-primary' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>{projectAnalytics?.total_hours_worked}</div>
						<div className='mt-1 flex items-center text-xs font-medium text-accent'>
							Total checked in hours
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Today's Activity */}
			{/* <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
				<Card>
					<CardHeader>
						<div className='flex items-center justify-between'>
							<div>
								<CardTitle>Today's Schedule</CardTitle>
								<CardDescription>Upcoming events and meetings</CardDescription>
							</div>
							<Button variant='ghost' size='icon'>
								<CalendarDays className='h-4 w-4' />
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						<div className='space-y-4'>
							{[
								{ time: '09:00 AM', title: 'Team Standup', duration: '30m' },
								{ time: '10:30 AM', title: 'Client Meeting', duration: '1h' },
								{ time: '02:00 PM', title: 'Site Inspection', duration: '2h' },
							].map((event, index) => (
								<div key={index} className='flex items-center space-x-4 rounded-lg border p-3'>
									<div className='flex-none'>
										<Timer className='h-4 w-4 text-muted-foreground' />
									</div>
									<div className='min-w-0 flex-1'>
										<p className='text-sm font-medium'>{event.title}</p>
										<p className='text-xs text-muted-foreground'>
											{event.time} • {event.duration}
										</p>
									</div>
									<Badge variant='outline'>{event.duration}</Badge>
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<div className='flex items-center justify-between'>
							<div>
								<CardTitle>Recent Updates</CardTitle>
								<CardDescription>Latest project activities</CardDescription>
							</div>
							<Button variant='ghost' size='icon'>
								<AlertCircle className='h-4 w-4' />
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						<div className='space-y-4'>
							{[
								{
									status: 'completed',
									title: 'Foundation work completed',
									time: '2h ago',
									icon: CheckCircle,
								},
								{
									status: 'in-progress',
									title: 'Electrical installation',
									time: '4h ago',
									icon: Clock,
								},
								{
									status: 'blocked',
									title: 'Material delivery delayed',
									time: '6h ago',
									icon: XCircle,
								},
							].map((update, index) => (
								<div key={index} className='flex items-start space-x-4'>
									<div
										className={`mt-0.5 rounded-full p-1.5 ${
											update.status === 'completed'
												? 'bg-green-100 text-green-700'
												: update.status === 'in-progress'
													? 'bg-blue-100 text-blue-700'
													: 'bg-red-100 text-red-700'
										}`}
									>
										<update.icon className='h-3 w-3' />
									</div>
									<div className='min-w-0 flex-1'>
										<p className='text-sm font-medium'>{update.title}</p>
										<p className='text-xs text-muted-foreground'>{update.time}</p>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<div className='flex items-center justify-between'>
							<div>
								<CardTitle>Team Activity</CardTitle>
								<CardDescription>Recent team member actions</CardDescription>
							</div>
							<Button variant='ghost' size='icon'>
								<Users2 className='h-4 w-4' />
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						<div className='space-y-4'>
							{[
								{ name: 'Sarah K.', action: 'Updated site documentation', time: '15m ago' },
								{ name: 'Mike R.', action: 'Completed safety inspection', time: '1h ago' },
								{ name: 'Anna M.', action: 'Uploaded new drawings', time: '2h ago' },
							].map((activity, index) => (
								<div key={index} className='flex items-start space-x-4'>
									<div className='flex-none'>
										<div className='flex h-8 w-8 items-center justify-center rounded-full bg-secondary'>
											<span className='text-sm font-medium'>{activity.name.charAt(0)}</span>
										</div>
									</div>
									<div className='min-w-0 flex-1'>
										<p className='text-sm font-medium'>{activity.name}</p>
										<p className='text-xs text-muted-foreground'>{activity.action}</p>
										<p className='text-xs text-muted-foreground'>{activity.time}</p>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			</div> */}

			{/* Project and Customer Details Section */}
			<div className='space-y-6'>
				{/* Project Overview Card */}
				<div className='rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-900/5'>
					<div className='flex items-center justify-between border-b border-gray-100 pb-6'>
						<div className='space-y-1'>
							<h2 className='text-xl font-semibold tracking-tight'>Project Overview</h2>
							<p className='text-sm text-gray-500'>Key metrics and project health</p>
						</div>
						<div className='flex items-center gap-3'>
							{/* <Button variant='outline' size='sm' className='h-9 gap-1.5'>
								<Download className='h-4 w-4' />
								Export Report
							</Button> */}
							<Button
								size='sm'
								className='h-9'
								onClick={() => {
									if (
										auth.user.permissions.includes('projects.overview.none') ||
										auth.user.permissions.includes('projects.overview.read-only')
									) {
										return router.get(route('404'));
									} else {
										router.get(route('edit-project', { id: project?.project_id }));
									}
								}}
							>
								Update Status
							</Button>
						</div>
					</div>

					<div className='mt-6 grid gap-6 md:grid-cols-12'>
						{/* Left Column - Project Stats */}
						<div className='space-y-6 md:col-span-8'>
							{/* Timeline Progress */}
							<div className='rounded-lg border border-gray-100 p-4'>
								<div className='mb-4 flex items-center justify-between'>
									<div>
										<div className='text-sm font-medium text-gray-900'>Project Timeline</div>
										<div className='text-sm text-gray-500'>
											{project?.start_date ? format(project?.start_date, 'PPP') : 'Start'} -{' '}
											{project?.end_date ? format(project?.end_date, 'PPP') : 'End'}
										</div>
									</div>
									<Badge variant='secondary' className='gap-1.5'>
										{/* <Clock className='h-3 w-3' /> */}
										{project?.status?.replace('_', ' ')}
									</Badge>
								</div>
								{/* <div className='mt-6 space-y-2'>
									<div className='flex items-center justify-between text-sm'>
										<span className='font-medium text-gray-700'>Overall Progress</span>
										<span className='font-medium text-gray-900'>{project?.progress || 50}%</span>
									</div>
									<div className='h-2 overflow-hidden rounded-full bg-gray-100'>
										<div
											className='h-full bg-blue-600 transition-all duration-500'
											style={{ width: `${project?.progress || 50}%` }}
										/>
									</div>
								</div> */}
							</div>

							{/* Task Summary */}
							<div className='grid grid-cols-2 gap-4'>
								<div className='space-y-4 rounded-lg border border-gray-100 p-4'>
									<div className='flex items-center justify-between'>
										<div className='text-sm font-medium text-gray-900'>Site Activities</div>
										<Badge variant='outline' className='text-xs'>
											This Week
										</Badge>
									</div>
									<div className='grid grid-cols-2 gap-4'>
										<div>
											<div className='text-2xl font-semibold text-gray-900'>-</div>
											<div className='text-sm text-gray-500'>Total Activities</div>
										</div>
										<div>
											<div className='text-2xl font-semibold text-green-600'>-</div>
											<div className='text-sm text-gray-500'>Completed</div>
										</div>
										<div>
											<div className='text-2xl font-semibold text-yellow-600'>-</div>
											<div className='text-sm text-gray-500'>In Progress</div>
										</div>
										<div>
											<div className='text-2xl font-semibold text-red-600'>-</div>
											<div className='text-sm text-gray-500'>Delayed</div>
										</div>
									</div>
								</div>
								<div className='space-y-4 rounded-lg border border-gray-100 p-4'>
									<div className='flex items-center justify-between'>
										<div className='text-sm font-medium text-gray-900'>Site Incident</div>
										<Badge variant='outline' className='text-xs'>
											Updated Today
										</Badge>
									</div>
									<div className='grid grid-cols-2 gap-4'>
										<div>
											<div className='text-2xl font-semibold text-red-600'>-</div>
											<div className='text-sm text-gray-500'>Safety Issues</div>
										</div>
										<div>
											<div className='text-2xl font-semibold text-yellow-600'>-</div>
											<div className='text-sm text-gray-500'>Pending Approvals</div>
										</div>
										<div>
											<div className='text-2xl font-semibold text-green-600'>-</div>
											<div className='text-sm text-gray-500'>Passed Inspections</div>
										</div>
										<div>
											<div className='text-2xl font-semibold text-blue-600'>-</div>
											<div className='text-sm text-gray-500'>Scheduled</div>
										</div>
									</div>
								</div>
							</div>
						</div>

						{/* Right Column - Team & Stakeholders */}
						<div className='space-y-6 md:col-span-4'>
							{/* Project Team */}
							<div className='rounded-lg border border-gray-100 p-4'>
								<div className='mb-4 flex items-center justify-between'>
									<div className='text-sm font-medium text-gray-900'>Recent Team Members</div>
									{/* <Button variant='ghost' size='sm' className='h-8 text-xs'>
										View All
									</Button> */}
								</div>
								<div className='space-y-3'>
									{projectAnalytics?.site_team?.length > 0 ? (
										projectAnalytics?.site_team?.map((member, index) => (
											<div key={index} className='flex items-center gap-3'>
												<div className='flex h-8 w-8 items-center justify-center rounded-full bg-primary/10'>
													<span className='text-sm font-medium text-primary'>
														{member.user.name.charAt(0)}
													</span>
												</div>
												<div>
													<div className='text-sm font-medium text-gray-900'>
														{member.user.name}
													</div>
													<div className='text-xs text-gray-500'>
														{member.user.roles[0].name}
													</div>
												</div>
											</div>
										))
									) : (
										<div className='text-sm text-gray-500'>No team members found</div>
									)}
								</div>
							</div>

							{/* Recent Activity */}
							<div className='rounded-lg border border-gray-100 p-4'>
								<div className='mb-4 flex items-center justify-between'>
									<div className='text-sm font-medium text-gray-900'>Recent Work Logs</div>
									<Badge variant='outline' className='text-xs'>
										Today
									</Badge>
								</div>
								<div className='space-y-3'>
									{projectAnalytics?.work_logs?.length > 0 ? (
										projectAnalytics?.work_logs?.map((activity, index) => (
											<div key={index} className='flex items-center gap-2 text-sm'>
												<div
													className={`h-1.5 w-1.5 rounded-full ${index % 2 === 0 ? 'bg-blue-500' : 'bg-green-500'}`}
												/>
												<span className='font-medium text-gray-900'>
													{activity.activity_name}
												</span>
											</div>
										))
									) : (
										<div className='text-sm text-gray-500'>No work logs found</div>
									)}
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Project Metrics */}
				<div className='grid gap-6 md:grid-cols-3'>
					{/* Financial Metrics */}
					{/* <div className='rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-900/5'>
						<div className='flex items-center justify-between'>
							<h3 className='font-semibold text-gray-900'>Cost Management</h3>
							<Button variant='ghost' size='sm' className='h-8 text-xs'>
								View Details
							</Button>
						</div>
						<div className='mt-6 space-y-4'>
							<div>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-gray-500'>Budget Spent</span>
									<span className='font-medium text-gray-900'>65%</span>
								</div>
								<div className='mt-2 h-2 overflow-hidden rounded-full bg-gray-100'>
									<div className='h-full w-[65%] bg-green-500' />
								</div>
							</div>
							<div>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-gray-500'>Labor Costs</span>
									<span className='font-medium text-gray-900'>72%</span>
								</div>
								<div className='mt-2 h-2 overflow-hidden rounded-full bg-gray-100'>
									<div className='h-full w-[72%] bg-blue-500' />
								</div>
							</div>
							<div>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-gray-500'>Material Costs</span>
									<span className='font-medium text-gray-900'>58%</span>
								</div>
								<div className='mt-2 h-2 overflow-hidden rounded-full bg-gray-100'>
									<div className='h-full w-[58%] bg-yellow-500' />
								</div>
							</div>
						</div>
					</div> */}

					{/* Quality Metrics */}
					{/* <div className='rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-900/5'>
						<div className='flex items-center justify-between'>
							<h3 className='font-semibold text-gray-900'>Quality Control</h3>
							<Button variant='ghost' size='sm' className='h-8 text-xs'>
								View Details
							</Button>
						</div>
						<div className='mt-6 space-y-4'>
							<div className='flex items-center justify-between'>
								<div>
									<div className='text-sm font-medium text-gray-900'>Safety Rating</div>
									<div className='text-2xl font-semibold text-green-600'>98%</div>
								</div>
								<Badge variant='outline' className='text-xs'>
									Above Standard
								</Badge>
							</div>
							<div className='flex items-center justify-between'>
								<div>
									<div className='text-sm font-medium text-gray-900'>Inspection Pass Rate</div>
									<div className='text-2xl font-semibold text-blue-600'>92%</div>
								</div>
								<Badge variant='outline' className='text-xs'>
									Above Target
								</Badge>
							</div>
							<div className='flex items-center justify-between'>
								<div>
									<div className='text-sm font-medium text-gray-900'>Material Quality</div>
									<div className='text-2xl font-semibold text-yellow-600'>95%</div>
								</div>
								<Badge variant='outline' className='text-xs'>
									On Standard
								</Badge>
							</div>
						</div>
					</div> */}

					{/* Resource Utilization */}
					{/* <div className='rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-900/5'>
						<div className='flex items-center justify-between'>
							<h3 className='font-semibold text-gray-900'>Resource Management</h3>
							<Button variant='ghost' size='sm' className='h-8 text-xs'>
								View Details
							</Button>
						</div>
						<div className='mt-6 space-y-4'>
							<div>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-gray-500'>Workforce Utilization</span>
									<span className='font-medium text-gray-900'>85%</span>
								</div>
								<div className='mt-2 h-2 overflow-hidden rounded-full bg-gray-100'>
									<div className='h-full w-[85%] bg-primary' />
								</div>
							</div>
							<div>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-gray-500'>Equipment Usage</span>
									<span className='font-medium text-gray-900'>78%</span>
								</div>
								<div className='mt-2 h-2 overflow-hidden rounded-full bg-gray-100'>
									<div className='h-full w-[78%] bg-primary' />
								</div>
							</div>
							<div>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-gray-500'>Material Inventory</span>
									<span className='font-medium text-gray-900'>92%</span>
								</div>
								<div className='mt-2 h-2 overflow-hidden rounded-full bg-gray-100'>
									<div className='h-full w-[92%] bg-primary' />
								</div>
							</div>
						</div>
					</div> */}
				</div>
			</div>
		</div>
	);
}
