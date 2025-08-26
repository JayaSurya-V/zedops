import React from 'react';
import { cn } from '@/lib/utils';
import { TimelineColumnInterface } from '@/interface/schedule.interface';

interface TimelineHeaderProps {
	columns: TimelineColumnInterface[];
	viewMode: 'weekly' | 'monthly' | 'table';
}

const TimelineHeader: React.FC<TimelineHeaderProps> = ({ columns, viewMode }) => {
	const columnWidth = (viewMode === 'weekly' || viewMode === 'table') ? 'w-24' : 'w-32';

	return (
		<div className="flex bg-muted/50 min-w-max">
			{/* Timeline Headers */}
			{columns.map((column, index) => (
				<div
					key={index}
					className={cn(
						columnWidth,
						"px-2 py-3 border-r border-border text-center text-sm font-medium flex-shrink-0",
						column.isToday ? 'bg-yellow-50 border-yellow-200' : ''
					)}
				>
					{column.label}
				</div>
			))}
		</div>
	);
};

export default TimelineHeader;
