import _app from '@/pages/_app';
import React, { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { Building2, Users, Clock, Plus, Loader2, HardHat, AlertTriangle } from 'lucide-react';
import ProjectListView from '@/components/A_home-projects/ProjectListView';
import { ProjectAnalytics } from '@/components/A_project-management/analytics/ProjectAnalytics';
import { Project } from '@/interface/projectmanagement.interface';
import { router } from '@inertiajs/react';

interface ProjectStatus {
	status: string;
	projects: number;
	fill: string;
}

// Add this interface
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

interface ProjectsAnalytics {
	total_projects: number;
	total_users: number;
	total_incidents: number;
	total_issue_and_concerns: number;
	total_hours_worked: number;
}

export default function AllProjectsPage({ projects }: { projects: { data: Project[] } }) {
	const { auth, projectAnalytics } = usePage().props as unknown as {
		auth: Auth;
		projectAnalytics: ProjectsAnalytics;
	};
	const [loadingCreateProject, setLoadingCreateProject] = useState<boolean>(false);

	// If user has no project permissions, return null
	if (auth.user.permissions.includes('projects.none')) {
		return null;
	}

	// Check if user has read-only permissions
	const isReadOnly = auth.user.permissions.includes('projects.read-only');

	const handleNavigateToCreateProject = () => {
		setLoadingCreateProject(true);
		router.get(
			'/project-management/create-project',
			{},
			{
				onFinish: () => setLoadingCreateProject(false),
			}
		);
	};
	const formatHours = (hours: number) => {
		const h = Math.floor(hours);
		const m = Math.round((hours - h) * 60);
		return `${h}.${m}`;
	};

	return (
		<>
			<Head title='All Projects' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>All Projects</h2>
						<p className='text-muted-foreground'>Welcome to your project management dashboard.</p>
					</div>
					{!isReadOnly && (
						<div className='flex items-center gap-4'>
							{/*<Button variant='outline'>
								<Download className='mr-2 h-4 w-4' />
								Export Report
							</Button>*/}
							<Button onClick={handleNavigateToCreateProject}>
								{loadingCreateProject ? (
									<Loader2 className='mr-2 h-4 w-4 animate-spin' />
								) : (
									<Plus className='mr-2 h-4 w-4' />
								)}
								New Project
							</Button>
						</div>
					)}
				</div>

				<Tabs defaultValue='overview' className='space-y-4'>
					{/*<TabsList>
						<TabsTrigger value='overview'>Overview</TabsTrigger>
						<TabsTrigger value='analytics'>Analytics</TabsTrigger>
					</TabsList>*/}

					<TabsContent value='overview' className='space-y-4'>
						{/* Key Metrics */}
						<div className='grid gap-4 md:grid-cols-3 lg:grid-cols-5'>
							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Total Active Projects</CardTitle>
									<Building2 className='h-4 w-4 text-accent' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>{projectAnalytics?.total_projects ?? 0}</div>
									{/*<div className='mt-1 flex items-center text-xs font-medium text-green-500'>
										<ArrowUpRight className='mr-1 h-3 w-3' />
										+2 from last month
									</div>*/}
								</CardContent>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Total Users</CardTitle>
									<Users className='h-4 w-4 text-accent' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>{projectAnalytics?.total_users ?? 0}</div>
									{/*<div className='mt-1 flex items-center text-xs font-medium text-green-500'>
										<ArrowUpRight className='mr-1 h-3 w-3' />
										+5 new this month
									</div>*/}
								</CardContent>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Total Incidents</CardTitle>
									<HardHat className='h-4 w-4 text-accent' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>{projectAnalytics?.total_incidents ?? 0}</div>
									{/*<div className='space-y-2'>
										<p className='text-xs text-muted-foreground'>Total hours this week</p>
										<Progress value={75} className='h-1' />
									</div>*/}
								</CardContent>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Issue Raised</CardTitle>
									<AlertTriangle className='h-4 w-4 text-accent' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>
										{projectAnalytics?.total_issue_and_concerns ?? 0}
									</div>
									{/*<div className='mt-1 flex items-center text-xs font-medium text-red-500'>
										<ArrowDownRight className='mr-1 h-3 w-3' />
										5% over budget
									</div>*/}
								</CardContent>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Hours Worked</CardTitle>
									<Clock className='h-4 w-4 text-accent' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>
										{formatHours(projectAnalytics?.total_hours_worked ?? 0)}
									</div>
									{/*<div className='mt-1 flex items-center text-xs font-medium text-red-500'>
										<ArrowDownRight className='mr-1 h-3 w-3' />
										5% over budget
									</div>*/}
								</CardContent>
							</Card>
						</div>

						{/* Project List and Charts */}
						<div className='grid grid-cols-7 gap-4'>
							<Card className='col-span-7'>
								<CardHeader>
									<CardTitle>Project List</CardTitle>
									<CardDescription>Manage and monitor all your active projects</CardDescription>
								</CardHeader>
								<CardContent>
									<ProjectListView projects={projects.data} />
								</CardContent>
							</Card>
						</div>
					</TabsContent>

					<TabsContent value='analytics' className='space-y-4'>
						<ProjectAnalytics />
					</TabsContent>
				</Tabs>
			</div>
		</>
	);
}

AllProjectsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
