import React from 'react';
import { ChevronRight, ChevronDown, Users, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProjectActivityInterface, TimelineColumnInterface } from '@/interface/schedule.interface';
import { parseDate } from '@/lib/dateUtil';
import { Button } from '@/components/ui';

interface GanttRowProps {
	activity: ProjectActivityInterface;
	timelineColumns: TimelineColumnInterface[];
	viewMode: 'weekly' | 'monthly' | 'table';
	startDate: Date;
	endDate: Date;
	isExpanded: boolean;
	onToggleExpand: (itemId: string) => void;
	hasChildren: boolean;
	isEven: boolean;
	showOnlyActivity?: boolean;
	showOnlyTimeline?: boolean;
}

const GanttRow: React.FC<GanttRowProps> = ({
											   activity,
											   timelineColumns,
											   viewMode,
											   startDate,
											   endDate,
											   isExpanded,
											   onToggleExpand,
											   hasChildren,
											   isEven,
											   showOnlyActivity = false,
											   showOnlyTimeline = false
										   }) => {
	const columnWidth = (viewMode === 'weekly' || viewMode === 'table') ? 'w-24' : 'w-32';

	const activityStart = activity.bl1_start ? parseDate(activity.bl1_start) : null;
	const activityEnd = activity.end_date ? parseDate(activity.end_date) : null;

	const getStatusColor = (status?: string) => {
		switch (status) {
			case 'completed': return 'bg-primary';
			case 'in-progress': return 'bg-orange-500';
			case 'delayed': return 'bg-destructive';
			default: return 'bg-gray-300';
		}
	};

	const getStatusIcon = (status?: string) => {
		switch (status) {
			case 'completed': return <CheckCircle className="w-4 h-4 text-primary" />;
			case 'in-progress': return <Clock className="w-4 h-4 text-accent" />;
			case 'delayed': return <AlertCircle className="w-4 h-4 text-destructive" />;
			default: return <Clock className="w-4 h-4 text-muted-foreground" />;
		}
	};

	const calculateBarPosition = () => {
		if (!activityStart || !activityEnd) return null;

		// Calculate position based on timeline columns
		const columnWidthPx = (viewMode === 'weekly' || viewMode === 'table') ? 96 : 128; // w-24 = 96px, w-32 = 128px
		const totalColumns = timelineColumns.length;
		const totalWidth = totalColumns * columnWidthPx;

		// Find which columns the activity spans
		let startColumnIndex = -1;
		let endColumnIndex = -1;

		timelineColumns.forEach((column, index) => {
			const columnStart = column.date;
			const columnEnd = viewMode === 'weekly'
				? new Date(columnStart.getTime() + 7 * 24 * 60 * 60 * 1000)
				: new Date(columnStart.getFullYear(), columnStart.getMonth() + 1, 0);

			if (activityStart >= columnStart && activityStart <= columnEnd && startColumnIndex === -1) {
				startColumnIndex = index;
			}
			if (activityEnd >= columnStart && activityEnd <= columnEnd && endColumnIndex === -1) {
				endColumnIndex = index;
			}
		});

		// If we couldn't find exact matches, find the closest columns
		if (startColumnIndex === -1) {
			startColumnIndex = timelineColumns.findIndex(col => col.date >= activityStart);
			if (startColumnIndex === -1) startColumnIndex = timelineColumns.length - 1;
		}

		if (endColumnIndex === -1) {
			endColumnIndex = timelineColumns.findIndex(col => col.date >= activityEnd);
			if (endColumnIndex === -1) endColumnIndex = timelineColumns.length - 1;
		}

		// Calculate precise positioning within columns
		const startColumn = timelineColumns[startColumnIndex];
		const endColumn = timelineColumns[endColumnIndex];

		if (!startColumn || !endColumn) return null;

		// Calculate offset within the start column
		const startColumnDuration = viewMode === 'weekly' ? 7 :
			new Date(startColumn.date.getFullYear(), startColumn.date.getMonth() + 1, 0).getDate();
		const startDayOffset = Math.max(0, Math.ceil((activityStart.getTime() - startColumn.date.getTime()) / (1000 * 60 * 60 * 24)));
		const startOffsetPercent = (startDayOffset / startColumnDuration) * (columnWidthPx / totalWidth) * 100;

		// Calculate offset within the end column
		const endColumnDuration = viewMode === 'weekly' ? 7 :
			new Date(endColumn.date.getFullYear(), endColumn.date.getMonth() + 1, 0).getDate();
		const endDayOffset = Math.min(endColumnDuration, Math.ceil((activityEnd.getTime() - endColumn.date.getTime()) / (1000 * 60 * 60 * 24)));
		const endOffsetPercent = (endDayOffset / endColumnDuration) * (columnWidthPx / totalWidth) * 100;

		// Calculate final position
		const leftPercent = (startColumnIndex * columnWidthPx / totalWidth) * 100 + startOffsetPercent;
		const rightPercent = (endColumnIndex * columnWidthPx / totalWidth) * 100 + endOffsetPercent;
		const widthPercent = rightPercent - leftPercent;

		return {
			left: `${Math.max(0, leftPercent)}%`,
			width: `${Math.max(1, Math.min(widthPercent, 100 - leftPercent))}%`
		};
	};

	const barPosition = calculateBarPosition();
	const indentLevel = (activity.level || 0) * 20;

	if (showOnlyActivity) {
		return (
			<div className={cn(
				"px-4 py-3 flex items-center transition-colors hover:bg-muted/50",
				isEven ? 'bg-background' : 'bg-muted/20'
			)}>
				<div style={{ marginLeft: `${indentLevel}px` }} className="flex items-center gap-2 min-w-0 flex-1">
					{hasChildren && (
						<Button
							variant="ghost"
							size="icon"
							className="h-6 w-6 p-0"
							onClick={() => onToggleExpand(activity.activity_id)}
						>
							{isExpanded ? (
								<ChevronDown className="w-4 h-4" />
							) : (
								<ChevronRight className="w-4 h-4" />
							)}
						</Button>
					)}

					<div className="flex items-center gap-2 min-w-0 flex-1">
						{getStatusIcon(activity.status)}
						<div className="min-w-0 flex-1">
							<div className="font-medium truncate">
								{activity.activity_name || activity.activity_id}
							</div>
							{activity.activity_name && (
								<div className="text-xs text-muted-foreground truncate">
									{activity.activity_id}
								</div>
							)}
							{activity.resources && (
								<div className="flex items-center gap-1 mt-1">
									<Users className="w-3 h-3 text-muted-foreground" />
									<span className="text-xs text-muted-foreground truncate">
                    {activity.resources.join(', ')}
                  </span>
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (showOnlyTimeline) {
		return (
			<div className={cn(
				"flex relative transition-colors hover:bg-muted/50 h-12",
				isEven ? 'bg-background' : 'bg-muted/20'
			)}>
				{/* Timeline Columns */}
				{timelineColumns.map((column, index) => (
					<div
						key={index}
						className={cn(
							columnWidth,
							"border-r border-border relative",
							column.isToday && "bg-yellow-50"
						)}
					>
						{column.isToday && (
							<div className="absolute inset-y-0 left-1/2 w-0.5 bg-yellow-400 z-20"></div>
						)}
					</div>
				))}

				{/* Gantt Bar */}
				{barPosition && (
					<div
						className="absolute top-1/2 transform -translate-y-1/2 h-6 rounded-md flex items-center z-10"
						style={barPosition}
					>
						<div className={cn(
							"w-full h-full rounded-md relative overflow-hidden",
							getStatusColor(activity.status)
						)}>
							{/* Progress Bar */}
							{activity.progress !== undefined && (
								<div
									className="absolute top-0 left-0 h-full bg-white bg-opacity-30 rounded-md"
									style={{ width: `${activity.progress}%` }}
								></div>
							)}

							{/* Duration Text */}
							<div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-medium text-white px-2 truncate">
                  {activity.original_duration}d
					{activity.progress !== undefined && ` (${activity.progress}%)`}
                </span>
							</div>
						</div>
					</div>
				)}
			</div>
		);
	}

	return (
		<div className={cn(
			"flex transition-colors",
			isEven ? 'bg-background' : 'bg-muted/20'
		)}>
			{/* Activity Column */}
			<div className="w-96 px-4 py-3 flex items-center">
				<div style={{ marginLeft: `${indentLevel}px` }} className="flex items-center gap-2 min-w-0 flex-1">
					{hasChildren && (
						<Button
							variant="ghost"
							size="icon"
							className="h-6 w-6 p-0"
							onClick={() => onToggleExpand(activity.activity_id)}
						>
							{isExpanded ? (
								<ChevronDown className="w-4 h-4" />
							) : (
								<ChevronRight className="w-4 h-4" />
							)}
						</Button>
					)}

					<div className="flex items-center gap-2 min-w-0 flex-1">
						{getStatusIcon(activity.status)}
						<div className="min-w-0 flex-1">
							<div className="font-medium truncate">
								{activity.activity_name || activity.activity_id}
							</div>
							{activity.activity_name && (
								<div className="text-xs text-muted-foreground truncate">
									{activity.activity_id}
								</div>
							)}
							{activity.resources && (
								<div className="flex items-center gap-1 mt-1">
									<Users className="w-3 h-3 text-muted-foreground" />
									<span className="text-xs text-muted-foreground truncate">
                    {activity.resources.join(', ')}
                  </span>
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default GanttRow;
