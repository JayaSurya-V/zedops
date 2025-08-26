'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, ArrowDownRight, BarChart3 } from 'lucide-react';

interface ProjectStatus {
	status: string;
	projects: number;
	fill: string;
}

const chartConfig = {
	onGoing: {
		label: 'On Going',
		color: 'hsl(45, 100%, 85%)',
	},
	bidding: {
		label: 'Bidding',
		color: 'hsl(210, 100%, 85%)',
	},
	onHold: {
		label: 'On Hold',
		color: 'hsl(270, 100%, 85%)',
	},
	others: {
		label: 'Others',
		color: 'hsl(0, 0%, 85%)',
	},
	completed: {
		label: 'Completed',
		color: 'hsl(160, 100%, 85%)',
	},
};

export function ProjectStatusChartView({ chartData }: { chartData: ProjectStatus[] }) {
	// Calculate total projects and completion metrics
	const totalProjects = chartData.reduce((sum, item) => sum + item.projects, 0);
	const completedProjects = chartData.find(item => item.status.toLowerCase() === 'completed')?.projects || 0;
	const activeProjects = chartData.find(item => item.status.toLowerCase() === 'started')?.projects || 0;

	// Calculate month-over-month change (example values - replace with actual data)
	const previousMonthTotal = totalProjects - 2; // Example: 2 new projects this month
	const monthlyChange = ((totalProjects - previousMonthTotal) / previousMonthTotal) * 100;

	return (
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div>
						<CardTitle>Project Status Overview</CardTitle>
						<CardDescription>Distribution of projects by status</CardDescription>
					</div>
					<Button variant="outline" size="sm">
						<BarChart3 className="mr-2 h-4 w-4" />
						Analytics
					</Button>
				</div>
			</CardHeader>
			<CardContent>
				<div className="grid gap-4">
					{/* Key Metrics */}
					<div className="grid grid-cols-3 gap-4">
						<div className="space-y-1">
							<p className="text-sm font-medium text-muted-foreground">Total Projects</p>
							<p className="text-2xl font-bold">{totalProjects}</p>
							<div className="flex items-center text-xs">
								{monthlyChange >= 0 ? (
									<>
										<ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
										<span className="text-green-500">{monthlyChange.toFixed(1)}% from last month</span>
									</>
								) : (
									<>
										<ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
										<span className="text-red-500">{Math.abs(monthlyChange).toFixed(1)}% from last month</span>
									</>
								)}
							</div>
						</div>
						<div className="space-y-1">
							<p className="text-sm font-medium text-muted-foreground">Active Projects</p>
							<p className="text-2xl font-bold">{activeProjects}</p>
							<p className="text-xs text-muted-foreground">Currently in progress</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm font-medium text-muted-foreground">Completed</p>
							<p className="text-2xl font-bold">{completedProjects}</p>
							<p className="text-xs text-muted-foreground">Successfully delivered</p>
						</div>
					</div>

					{/* Chart */}
					<div className="h-[200px] w-full pt-4">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={chartData}>
								<XAxis
									dataKey="status"
									stroke="#888888"
									fontSize={12}
									tickLine={false}
									axisLine={false}
								/>
								<YAxis
									stroke="#888888"
									fontSize={12}
									tickLine={false}
									axisLine={false}
									tickFormatter={(value) => `${value}`}
								/>
								<Tooltip
									content={({ active, payload }) => {
										if (active && payload && payload.length) {
											return (
												<div className="rounded-lg border bg-background p-2 shadow-sm">
													<div className="grid grid-cols-2 gap-2">
														<div className="flex flex-col">
															<span className="text-[0.70rem] uppercase text-muted-foreground">
																Status
															</span>
															<span className="font-bold text-muted-foreground">
																{payload[0].payload.status}
															</span>
														</div>
														<div className="flex flex-col">
															<span className="text-[0.70rem] uppercase text-muted-foreground">
																Projects
															</span>
															<span className="font-bold">
																{payload[0].payload.projects}
															</span>
														</div>
													</div>
												</div>
											);
										}
										return null;
									}}
								/>
								<Bar
									dataKey="projects"
									fill="currentColor"
									radius={[4, 4, 0, 0]}
									className="fill-primary"
								/>
							</BarChart>
						</ResponsiveContainer>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
