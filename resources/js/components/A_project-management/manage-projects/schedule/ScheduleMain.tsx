import React from 'react';
import { Card, CardContent } from "@/components/ui/card";

export default function ScheduleMain() {
	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h2 className="text-2xl font-semibold tracking-tight">Project Schedule</h2>
					<p className="text-sm text-muted-foreground">Manage project timeline and events</p>
				</div>
			</div>

			<Card>
				<CardContent className="p-6">
					<div className="text-center py-8">
						<p className="text-muted-foreground">Schedule feature coming soon...</p>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
