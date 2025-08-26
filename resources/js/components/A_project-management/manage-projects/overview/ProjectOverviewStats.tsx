import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { usePage } from '@inertiajs/react';
import {
	TrendingUp,
	Clock,
	DollarSign,
	AlertCircle,
	CheckCircle,
	XCircle,
	AlertTriangle
} from "lucide-react";

export default function ProjectOverviewStats() {
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				permissions: string[];
			}
		}
	};

	// If user has no overview permissions, return null
	if (auth.user.permissions.includes('projects.overview.none')) {
		return null;
	}

	const stats = [
		{
			label: "Budget Utilization",
			value: "$158,000",
			total: "$245,000",
			percentage: 65,
			trend: "+2.5%",
			status: "positive",
			icon: DollarSign
		},
		{
			label: "Schedule Progress",
			value: "156 Days",
			total: "240 Days",
			percentage: 45,
			trend: "-3.2%",
			status: "warning",
			icon: Clock
		},
		{
			label: "Task Completion",
			value: "234",
			total: "345",
			percentage: 68,
			trend: "+5.1%",
			status: "positive",
			icon: CheckCircle
		},
		{
			label: "Risk Assessment",
			value: "8",
			total: "High Priority",
			percentage: 75,
			trend: "+2",
			status: "negative",
			icon: AlertTriangle
		}
	];

	return (
		<div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
			{stats.map((stat, index) => (
				<Card key={index}>
					<CardContent className="pt-6">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-2">
								<div className={`p-2 rounded-lg ${
									stat.status === 'positive' ? 'bg-green-100 text-green-700' :
									stat.status === 'warning' ? 'bg-yellow-100 text-yellow-700' :
									'bg-red-100 text-red-700'
								}`}>
									<stat.icon className="h-4 w-4" />
								</div>
								<span className="text-sm font-medium">{stat.label}</span>
							</div>
							<div className="flex items-center space-x-1">
								<TrendingUp className={`h-4 w-4 ${
									stat.status === 'positive' ? 'text-green-500' :
									stat.status === 'warning' ? 'text-yellow-500' :
									'text-red-500'
								}`} />
								<span className={`text-xs font-medium ${
									stat.status === 'positive' ? 'text-green-500' :
									stat.status === 'warning' ? 'text-yellow-500' :
									'text-red-500'
								}`}>
									{stat.trend}
								</span>
							</div>
						</div>
						<div className="mt-3">
							<div className="flex items-baseline space-x-2">
								<span className="text-2xl font-bold">{stat.value}</span>
								<span className="text-sm text-muted-foreground">of {stat.total}</span>
							</div>
							<div className="mt-3 space-y-2">
								<Progress
									value={stat.percentage}
									className={
										stat.status === 'positive' ? 'bg-green-100' :
										stat.status === 'warning' ? 'bg-yellow-100' :
										'bg-red-100'
									}
								/>
								<p className="text-xs text-muted-foreground">
									{stat.percentage}% Complete
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
