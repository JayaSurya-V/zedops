import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface TimelineItem {
	id: string | number;
	date: string;
	title: string;
	status: 'completed' | 'in-progress' | 'pending';
}

interface TimelineProps {
	items?: TimelineItem[];
	className?: string;
}

export function Timeline({ items = [], className }: TimelineProps) {
	const now = new Date();
	const startDate = items.length ? new Date(items[0].date) : now;
	const endDate = items.length ? new Date(items[items.length - 1].date) : now;
	const timeRange = endDate.getTime() - startDate.getTime();

	// Calculate progress value based on completed items
	const completedItems = items.filter(item => item.status === 'completed');
	const progressValue = (completedItems.length / Math.max(items.length, 1)) * 100;

	return (
		<div className={cn('relative pb-12 pt-8', className)}>
			{/* Timeline progress bar */}
			<Progress value={progressValue} className='h-1' />

			{/* Timeline nodes */}
			<div className='absolute inset-x-0 top-8'>
				{items.map(item => {
					const itemDate = new Date(item.date);
					const position = ((itemDate.getTime() - startDate.getTime()) / timeRange) * 100;

					return (
						<div key={item.id} className='absolute' style={{ left: `${position}%` }}>
							{/* Timeline node */}
							<div
								className={cn('absolute -mt-1 h-3 w-3 rounded-full border-2 border-background', {
									'bg-primary': item.status === 'completed',
									'bg-yellow-500': item.status === 'in-progress',
									'bg-muted': item.status === 'pending',
								})}
							/>

							{/* Date label */}
							<div className='absolute -mt-8 w-24 text-center text-sm text-muted-foreground' style={{ left: '-3rem' }}>
								{new Date(item.date).toLocaleDateString()}
							</div>

							{/* Title label */}
							<div
								className={cn('absolute mt-4 w-24 text-center text-xs', {
									'font-medium': item.status === 'completed' || item.status === 'in-progress',
								})}
								style={{ left: '-3rem' }}
							>
								{item.title}
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
