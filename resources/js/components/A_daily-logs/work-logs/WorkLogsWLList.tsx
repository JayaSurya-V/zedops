import { useState } from 'react';
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { FileIcon } from 'lucide-react';
import { TrashIcon } from '@heroicons/react/24/solid';
import { ShimmerRows } from '@/components/A_shared/Shimmer';

import { formatFileSize } from '@/utils/helper';

export interface WorkLog {
	id: number;
	created_at: string;
	updated_at: string;
	project_id: number;
	daily_log_id: number;
	activity_name: string;
	quantity: number;
	unit_id: number;
	team: string;
	work_type: string;
	attachments: string;
	unit: {
		id: number;
		name: string;
		abbreviation: string;
	};
	teamMembers: {
		id: number;
		first_name: string;
		last_name: string;
		email: string;
	}[];
}

const TABLE_HEADERS: { key: keyof WorkLog | 'actions' | 'attachments_display'; label: string }[] = [
	{ key: 'activity_name', label: 'Activity Name' },
	{ key: 'quantity', label: 'Quantity' },
	{ key: 'unit', label: 'Unit' },
	{ key: 'teamMembers', label: 'Team' },
	{ key: 'work_type', label: 'Work Type' },
	{ key: 'attachments_display', label: 'Attachments' },
	{ key: 'actions', label: 'Action' },
];

export default function WorkLogsWLList({
	workLogs,
	setRefresh,
	isLoading,
}: {
	workLogs: WorkLog[];
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
	isLoading: boolean;
}) {
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				permissions: string[];
			};
		};
	};
	const [open, setOpen] = useState<number | null>(null);

	const handleDelete = (id: number) => {
		router.delete(route('delete-work-log', { id }), {
			onSuccess: () => {
				Toast.success('Worklog deleted successfully');
				setOpen(null);
				setRefresh(prev => !prev);
			},
			onError: error => {
				Toast.error(Object.values(error)[0] || 'Failed to delete work log');
			},
		});
	};

	const formatWorkType = (type: string) => {
		if (type === 'main-work') return 'Main Work';
		if (type === 'over-time') return 'Over Time';
		return type;
	};

	const getTeamNames = (members: { id: number; first_name: string; last_name: string; email: string }[]) => {
		if (members.length <= 4) {
			return members.map(member => `${member.first_name} ${member.last_name}`).join(', ');
		} else {
			return (
				members
					.slice(0, 4)
					.map(member => `${member.first_name} ${member.last_name}`)
					.join(', ') + ` +${members.length - 4} more`
			);
		}
	};

	const renderAttachments = (attachments: string) => {
		const files = JSON.parse(attachments);
		return (
			<div className='flex flex-col gap-2'>
				{files.map(
					(
						file: {
							id: number;
							file_name: string;
							file_path: string;
							mime: string;
							size: number;
						},
						index: number
					) => (
						<div key={index} className='mb-2'>
							<a
								href={`/download-from-s3?key=${encodeURIComponent(file?.file_path)}`}
								target='_blank'
								rel='noreferrer'
								download
								className='flex'
							>
								<FileIcon size={16} className='mr-2 mt-0.5' />
								<div className='flex flex-col space-y-1'>
									<span className='text-sm font-medium'>{file.file_name}</span>
									<div className='-ml-1 flex items-center text-xs uppercase tracking-wide text-gray-500'>
										<span className='mr-1'>{formatFileSize(file.size)}</span>
										<span className='ml-1'>•</span>
										<span className='ml-1'>{file.mime}</span>
									</div>
								</div>
							</a>
						</div>
					)
				)}
			</div>
		);
	};

	return (
		<div className='border-t border-gray-200'>
			<Table className='table-fixed'>
				<TableHeader className={'border-t border-gray-200 bg-gray-100'}>
					<TableRow className={'text-xs/6 font-bold uppercase'}>
						{TABLE_HEADERS.map(header => (
							<TableHead className={'pl-8 font-semibold text-gray-700'} key={String(header.key)}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{isLoading ? (
						<ShimmerRows columnCount={TABLE_HEADERS.length} />
					) : workLogs.length > 0 ? (
						workLogs.map(worklog => (
							<TableRow key={worklog.id}>
								<TableCell className={'pl-8 text-gray-900'}>{worklog?.activity_name || '-'}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>{worklog?.quantity || '-'}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>{worklog?.unit?.abbreviation || '-'}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{getTeamNames(worklog?.teamMembers) || '-'}
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{formatWorkType(worklog?.work_type) || '-'}
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{worklog?.attachments && renderAttachments(worklog?.attachments) || '-'}
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{!auth.user.permissions.includes('projects.dailylog.read-only') ? (
										<AlertDialog
											open={open === worklog?.id}
											onOpenChange={isOpen => setOpen(isOpen ? worklog?.id : null)}
										>
											<AlertDialogTrigger asChild>
												<div className='inline-flex cursor-pointer items-center'>
													<TrashIcon className='h-5 w-5 text-gray-500' />
												</div>
											</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader>
													<AlertDialogTitle>Are you sure?</AlertDialogTitle>
													<AlertDialogDescription>
														This action cannot be undone. This will permanently delete this
														worklog.
													</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AppOutlineButton title='Cancel' onClick={() => setOpen(null)} />
													<AppButtonSolid
														title={'Delete'}
														onClick={() => handleDelete(worklog?.id)}
													/>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
									) : (
										<div className='inline-flex cursor-pointer items-center'>-</div>
									)}
								</TableCell>
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={7} className='h-24 text-center'>
								No worklogs found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
