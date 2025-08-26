import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { UserIcon, DocumentTextIcon } from '@heroicons/react/24/solid';
import { DailyLog } from '@/interface/projectmanagement.interface';
import { format, isValid, parseISO } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, ChevronRight, Loader2, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DailyLogListView({
	dailyLogs,
	projectId,
}: {
	dailyLogs?: DailyLog[];
	projectId: number | string;
}) {
	const [loadingLogId, setLoadingLogId] = useState<string | null>(null);

	const handleNavigateToDetails = (logId: string) => {
		setLoadingLogId(logId);
		router.get(
			`/project-management/${projectId}/daily-logs/${logId}/daily-logs-details`,
			{},
			{
				onFinish: () => setLoadingLogId(null),
			}
		);
	};

	const getStatusColor = (status: string) => {
		switch (status?.toLowerCase()) {
			case 'completed':
				return 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
			case 'in progress':
				return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100';
			case 'pending':
				return 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100';
			default:
				return 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100';
		}
	};

	const getStatusIndicatorColor = (status: string) => {
		switch (status?.toLowerCase()) {
			case 'completed':
				return 'bg-emerald-500';
			case 'in progress':
				return 'bg-blue-500';
			case 'pending':
				return 'bg-amber-500';
			default:
				return 'bg-slate-500';
		}
	};

	const formatDate = (dateString: string) => {
		try {
			if (!dateString) return 'N/A';

			// First try parsing as ISO date
			const parsedDate = parseISO(dateString);

			if (!isValid(parsedDate)) {
				// If not valid ISO date, try creating a new Date
				const date = new Date(dateString);
				if (!isValid(date)) return 'Invalid Date';
				return format(date, 'MMM dd, yyyy');
			}

			return format(parsedDate, 'MMM dd, yyyy');
		} catch (error) {
			console.error('Error formatting date:', error);
			return 'Invalid Date';
		}
	};

	const formatTime = (dateString: string) => {
		try {
			if (!dateString) return 'N/A';

			// First try parsing as ISO date
			const parsedDate = parseISO(dateString);

			if (!isValid(parsedDate)) {
				// If not valid ISO date, try creating a new Date
				const date = new Date(dateString);
				if (!isValid(date)) return 'Invalid Time';
				return format(date, 'hh:mm a');
			}

			return format(parsedDate, 'hh:mm a');
		} catch (error) {
			console.error('Error formatting time:', error);
			return 'Invalid Time';
		}
	};

	return (
		<div className='divide-y divide-border rounded-md border border-border bg-card'>
			{dailyLogs?.map((log, index) => (
				<div
					key={index}
					className='group relative flex cursor-pointer items-center gap-x-6 px-6 py-5 transition-all duration-200 hover:bg-slate-50/80'
					onClick={() => handleNavigateToDetails(log.id.toString())}
				>
					{/* Status Badge - Left Side */}
					<div
						className={cn(
							'absolute left-0 top-1/2 h-12 w-1.5 -translate-y-1/2 rounded-r-full transition-colors',
							getStatusIndicatorColor(log.status)
						)}
					/>

					{/* Date and Time Column */}
					<div className='w-44 flex-shrink-0'>
						<div className='flex flex-col'>
							<div className='mb-1 flex items-center gap-x-2'>
								<Calendar className='h-4 w-4' />
								<span className='text-sm font-medium'>{formatDate(log.arrival_date)}</span>
							</div>
							<div className='flex items-center gap-x-2'>
								<Clock className='h-4 w-4' />
								<span className='text-sm'>{log.arrival_time}</span>
							</div>
						</div>
					</div>

					{/* Main Content */}
					<div className='min-w-0 flex-1'>
						<div className='flex flex-col'>
							<div className='mb-1 flex items-center gap-x-4'>
								<h3 className='truncate text-base font-semibold text-slate-900 transition-colors'>
									{log?.project?.project_name || 'Untitled Project'}
								</h3>
								<Badge
									variant='outline'
									className={cn(
										'border text-xs font-medium uppercase shadow-sm transition-all',
										getStatusColor(log.status)
									)}
								>
									{log.status || 'Unknown'}
								</Badge>
							</div>

							<div className='flex items-center gap-x-4'>
								<div className='flex items-center gap-x-2 text-sm text-slate-600'>
									<UserIcon className='h-4 w-4 text-slate-500' />
									<span className='truncate'>
										Created by {log?.supervisor?.name || 'Unknown Supervisor'}
									</span>
								</div>
								<div className='flex items-center gap-x-2 text-sm text-slate-600'>
									<MapPin className='h-4 w-4 text-slate-500' />
									<span className='truncate'>Site Visit</span>
								</div>
							</div>
						</div>
					</div>

					{/* Right Arrow with View Details */}
					<div className='flex flex-shrink-0 items-center gap-x-2 pl-4'>
						<span className='text-sm font-medium transition-opacity'>View Details</span>
						{loadingLogId === log.id.toString() ? (
							<Loader2 className='h-4 w-4 animate-spin' />
						) : (
							<ChevronRight className='h-5 w-5' />
						)}
					</div>
				</div>
			))}

			{(!dailyLogs || dailyLogs.length === 0) && (
				<div className='flex flex-col items-center justify-center px-4 py-16'>
					<div className='mb-4 rounded-full bg-blue-50 p-3'>
						<DocumentTextIcon className='h-8 w-8' />
					</div>
					<h3 className='text-base font-semibold text-slate-900'>No daily logs</h3>
					<p className='mt-2 max-w-sm text-center text-sm text-slate-600'>
						Get started by creating a new daily log to track your project's progress.
					</p>
				</div>
			)}
		</div>
	);
}
