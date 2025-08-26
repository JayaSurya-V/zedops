import _app from '@/pages/_app';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { Building2, Users, AlertTriangle, HardHat } from 'lucide-react';
import { Overview } from '@/components/modules/construction/dashboard/overview';
import { RecentActivities } from '@/components/modules/construction/dashboard/recent-activities';
import { ProjectAnalytics } from '@/components/modules/construction/dashboard/analytics/project-analytics';
import { ProjectReports } from '@/components/modules/construction/dashboard/reports/project-reports';
import { SafetyDashboard } from '@/components/modules/construction/dashboard/safety/safety-dashboard';
import { Head, usePage } from '@inertiajs/react';
import React from 'react';

export default function DashboardPage() {
	const { total_users, total_projects, total_incidents, total_issue_and_concerns, project_status } = usePage()
		.props as unknown as {
		total_users: number;
		total_projects: number;
		total_incidents: number;
		total_issue_and_concerns: number;
		project_status: { name: string; total: number }[];
	};
	return (
		<>
			<Head title='Dashboard' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Dashboard</h2>
						<p className='text-muted-foreground'>Welcome back to your project overview.</p>
					</div>
					{/*<div className="flex items-center gap-4">
            <CalendarDateRangePicker />
            <Button>
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
          </div>*/}
				</div>

				<Tabs defaultValue='overview' className='space-y-4'>
					{/*<TabsList>
			  <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="safety">Safety</TabsTrigger>
          </TabsList>*/}

					<TabsContent value='overview' className='space-y-4'>
						{/* Key Metrics */}
						<div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Active Projects</CardTitle>
									<Building2 className='h-4 w-4 text-primary' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>{total_projects}</div>
									{/*<div className="flex items-center text-xs text-green-500 font-medium mt-1">
                    <ArrowUpRight className="h-3 w-3 mr-1" />
                    +2 from last month
                  </div>*/}
								</CardContent>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Total Users</CardTitle>
									<Users className='h-4 w-4 text-primary' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>{total_users}</div>
									{/*<div className="flex items-center text-xs text-green-500 font-medium mt-1">
                    <ArrowUpRight className="h-3 w-3 mr-1" />
                    +5 new this month
                  </div>*/}
								</CardContent>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Total Incidents</CardTitle>
									<HardHat className='h-4 w-4 text-primary' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>{total_incidents ?? 0}</div>
									{/*<div className="space-y-2">
                    <p className="text-xs text-muted-foreground">Equipment Utilization</p>
                    <Progress value={85} className="h-1" />
                  </div>*/}
								</CardContent>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Issues Raised</CardTitle>
									<AlertTriangle className='h-4 w-4 text-primary' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>{total_issue_and_concerns ?? 0}</div>
									{/*<div className="flex items-center text-xs text-green-500 font-medium mt-1">
                    30 days incident-free
                  </div>*/}
								</CardContent>
							</Card>
						</div>

						{/* Project Progress and Recent Activities */}
						<div className='grid gap-4 md:grid-cols-7'>
							{/*<Card className="col-span-4">
								<CardHeader>
								  <CardTitle>Project Progress Overview</CardTitle>
								  <CardDescription>Monthly completion rate across all active projects</CardDescription>
								</CardHeader>
								<CardContent className="pl-2">
								  <Overview />
								</CardContent>
							</Card>*/}

							<Card className='col-span-4'>
								<CardHeader>
									<CardTitle>Project Status Overview</CardTitle>
									<CardDescription>
										Monthly completion rate across all active projects
									</CardDescription>
								</CardHeader>
								<CardContent className='pl-2'>
									<Overview projectStatus={project_status} />
								</CardContent>
							</Card>

							<Card className='col-span-3'>
								<CardHeader>
									<CardTitle>Recent Activities</CardTitle>
									<CardDescription>Latest updates from your projects</CardDescription>
								</CardHeader>
								<CardContent>
									<RecentActivities />
								</CardContent>
							</Card>
						</div>

						{/* Additional Metrics */}
						{/*<div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Time Tracking</CardTitle>
									<Clock className='h-4 w-4 text-primary' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>164h</div>
									<p className='text-xs text-muted-foreground'>Total hours this week</p>
								</CardContent>
								<CardFooter className='p-2'>
									<div className='h-2 w-full overflow-hidden rounded-full bg-secondary/20'>
										<div className='h-full w-[75%] bg-primary' />
									</div>
								</CardFooter>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Budget Status</CardTitle>
									<DollarSign className='h-4 w-4 text-primary' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>$842.5K</div>
									<div className='mt-1 flex items-center text-xs font-medium text-red-500'>
										<ArrowDownRight className='mr-1 h-3 w-3' />
										5% over budget
									</div>
								</CardContent>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>Resource Allocation</CardTitle>
									<HardHat className='h-4 w-4 text-primary' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>92%</div>
									<p className='text-xs text-muted-foreground'>Current utilization rate</p>
								</CardContent>
							</Card>

							<Card className='transition-shadow hover:shadow-lg'>
								<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
									<CardTitle className='text-sm font-medium'>MaterialMaster Status</CardTitle>
									<Warehouse className='h-4 w-4 text-primary' />
								</CardHeader>
								<CardContent>
									<div className='text-2xl font-bold'>86%</div>
									<p className='text-xs text-muted-foreground'>Materials on schedule</p>
								</CardContent>
							</Card>
						</div>*/}

						{/* Project Timeline and Analytics */}
						{/*<div className='grid gap-4 md:grid-cols-2'>
							<Card>
								<CardHeader>
									<div className='flex items-center justify-between'>
										<div>
											<CardTitle>Upcoming Milestones</CardTitle>
											<CardDescription>Next 30 days project milestones</CardDescription>
										</div>
										<Button variant='outline' size='sm'>
											<Calendar className='mr-2 h-4 w-4' />
											View Calendar
										</Button>
									</div>
								</CardHeader>
								<CardContent>
									<div className='space-y-4'>
										<Milestone
											title='Foundation Completion'
											date='Mar 15, 2024'
											project='Downtown Office Complex'
											status='upcoming'
										/>
										<Milestone
											title='Steel Framework Installation'
											date='Mar 20, 2024'
											project='Residential Tower Phase 2'
											status='delayed'
										/>
										<Milestone
											title='Interior Finishing'
											date='Mar 12, 2024'
											project='Shopping Mall Renovation'
											status='completed'
										/>
									</div>
								</CardContent>
							</Card>

							<Card>
								<CardHeader>
									<div className='flex items-center justify-between'>
										<div>
											<CardTitle>Cost Analysis</CardTitle>
											<CardDescription>Monthly expense breakdown</CardDescription>
										</div>
										<Button variant='outline' size='sm'>
											<BarChart3 className='mr-2 h-4 w-4' />
											View Details
										</Button>
									</div>
								</CardHeader>
								<CardContent>
									<div className='h-[200px]'>
										<CostAnalysis />
									</div>
								</CardContent>
							</Card>
						</div>*/}
					</TabsContent>

					<TabsContent value='analytics' className='space-y-4'>
						<ProjectAnalytics />
					</TabsContent>

					<TabsContent value='reports' className='space-y-4'>
						<ProjectReports />
					</TabsContent>

					<TabsContent value='safety' className='space-y-4'>
						<SafetyDashboard />
					</TabsContent>
				</Tabs>
			</div>
		</>
	);
}

DashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
