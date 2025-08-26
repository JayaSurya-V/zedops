import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, ArrowRight } from 'lucide-react';

interface WorkLog {
	id: number;
	title: string;
	project: string;
	time: string;
	status: 'completed' | 'in-progress' | 'pending';
	assignee: string;
}

const todayLogs: WorkLog[] = [
	{
		id: 1,
		title: "Schedule owner walkthrough",
		project: "GASCO LPG Storage Capacity Expansion (Phase-II)",
		time: "09:00 AM",
		status: "pending",
		assignee: "John Doe"
	},
	{
		id: 2,
		title: "Site inspection and documentation",
		project: "GASCO LPG Storage Capacity Expansion (Phase-II)",
		time: "10:30 AM",
		status: "completed",
		assignee: "Jane Smith"
	},
	{
		id: 3,
		title: "Team coordination meeting",
		project: "GASCO LPG Storage Capacity Expansion (Phase-II)",
		time: "02:00 PM",
		status: "in-progress",
		assignee: "Mike Johnson"
	},
	{
		id: 4,
		title: "Quality control review",
		project: "GASCO LPG Storage Capacity Expansion (Phase-II)",
		time: "04:00 PM",
		status: "pending",
		assignee: "Sarah Wilson"
	}
];

const getStatusColor = (status: WorkLog['status']) => {
	const colors = {
		'completed': 'bg-green-100 text-green-800',
		'in-progress': 'bg-blue-100 text-blue-800',
		'pending': 'bg-yellow-100 text-yellow-800'
	};
	return colors[status];
};

export function TodayWorkLogView() {
	const today = new Date();
	const dayName = today.toLocaleDateString('en-US', { weekday: 'short' });
	const dayNumber = today.getDate();

	return (
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div>
						<CardTitle>Today's Schedule</CardTitle>
						<CardDescription>Work logs for {today.toLocaleDateString()}</CardDescription>
					</div>
					<Button variant="outline" size="sm">
						View All
						<ArrowRight className="ml-2 h-4 w-4" />
					</Button>
				</div>
			</CardHeader>
			<CardContent>
				<div className="grid grid-cols-7 gap-4">
					{/* Date Section */}
					<div className="col-span-1">
						<div className="flex h-20 flex-col items-center justify-center rounded-lg border bg-muted/50">
							<span className="text-sm font-medium">{dayName}</span>
							<span className="text-2xl font-bold">{dayNumber}</span>
						</div>
					</div>

					{/* Tasks Section */}
					<div className="col-span-6">
						<ScrollArea className="h-[300px] pr-4">
							<div className="space-y-4">
								{todayLogs.map((log) => (
									<div
										key={log.id}
										className="flex flex-col space-y-2 rounded-lg border bg-card p-4 shadow-sm transition-all hover:shadow"
									>
										<div className="flex items-center justify-between">
											<h4 className="font-semibold">{log.title}</h4>
											<Badge className={getStatusColor(log.status)}>
												{log.status.replace('-', ' ')}
											</Badge>
										</div>
										<p className="text-sm text-muted-foreground">{log.project}</p>
										<div className="flex items-center space-x-4 text-sm text-muted-foreground">
											<div className="flex items-center">
												<Clock className="mr-1 h-4 w-4" />
												{log.time}
											</div>
											<div className="flex items-center">
												<User className="mr-1 h-4 w-4" />
												{log.assignee}
											</div>
										</div>
									</div>
								))}
							</div>
						</ScrollArea>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
