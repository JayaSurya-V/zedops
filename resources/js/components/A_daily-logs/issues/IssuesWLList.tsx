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
import { Issue } from '@/interface/projectmanagement.interface';
import { format } from 'date-fns';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { FileIcon } from 'lucide-react';
import { TrashIcon } from '@heroicons/react/24/solid';
import { ShimmerRows } from '@/components/A_shared/Shimmer';

const TABLE_HEADERS: { key: keyof Issue | 'actions' | 'attachments_display' | 'teamMembers'; label: string }[] = [
	{ key: 'category', label: 'Category' },
	{ key: 'type', label: 'Type' },
	{ key: 'description', label: 'Description' },
	{ key: 'teamMembers', label: 'Team' },
	{ key: 'attachments_display', label: 'Attachments' },
	{ key: 'time', label: 'Time' },
	{ key: 'actions', label: 'Action' },
];

interface IssuesWLListProps {
	issues: Issue[];
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
	isReadOnly: boolean;
	isLoading: boolean;
}

export default function IssuesWLList({ issues, setRefresh, isReadOnly, isLoading }: IssuesWLListProps) {
	const [open, setOpen] = useState<number | null>(null);
	const [deleting, setDeleting] = useState(false);
	const handleDelete = (id: number) => {
		setDeleting(true);
		router.delete(`/project-management/issues-and-concerns/${id}`, {
			onSuccess: () => {
				Toast.success('Issue deleted successfully');
				setRefresh(prev => !prev);
				setOpen(null);
			},
			onError: () => {
				Toast.error('Failed to delete issue');
			},
			onFinish: () => {
				setDeleting(false);
			},
		});
	};

	const getTeamNames = (members: { id: number; first_name: string; last_name: string }[]) => {
		if (members?.length <= 4) {
			return members?.map(member => `${member.first_name} ${member.last_name}`).join(', ');
		} else if (members?.length > 4) {
			return (
				members
					?.slice(0, 4)
					?.map(member => `${member.first_name} ${member.last_name}`)
					?.join(', ') + ` +${members.length - 4} more`
			);
		}
		return '';
	};

	const renderAttachments = (attachments: string) => {
		const files = attachments ? JSON.parse(attachments) : [];
		return (
			<div className='flex gap-2'>
				{files.map((file: string, index: number) => (
					<a
						key={index}
						href={`/download-from-s3?key=${encodeURIComponent(file)}`}
						target='_blank'
						rel='noreferrer'
						download
						className='flex items-center text-blue-600 hover:text-blue-800'
					>
						<FileIcon size={16} className='mr-1' />
						<span className='text-xs'>File {index + 1}</span>
					</a>
				))}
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
						<ShimmerRows />
					) : issues.length > 0 ? (
						issues.map(issue => (
							<TableRow key={issue.id}>
								<TableCell className={'pl-8 text-gray-900'}>{issue.category}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>{issue.type}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>{issue.description}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{getTeamNames(issue?.teamMembers)}
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{issue?.attachments && issue.attachments.length > 0
										? renderAttachments(issue.attachments)
										: '-'}
								</TableCell>

								<TableCell className={'pl-8 text-gray-900'}>{issue?.time}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{!isReadOnly && (
										<AlertDialog open={open === issue.id} onOpenChange={() => setOpen(issue.id)}>
											<AlertDialogTrigger asChild>
												<TrashIcon className='h-4 w-4 cursor-pointer font-semibold text-gray-500' />
											</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader>
													<AlertDialogTitle>Are you sure?</AlertDialogTitle>
													<AlertDialogDescription>
														This action cannot be undone. This will permanently delete this
														issue.
													</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AppOutlineButton
														className={deleting ? 'opacity-50' : ''}
														title='Cancel'
														disabled={deleting}
														onClick={() => setOpen(null)}
													/>
													<AppButtonSolid
														className={deleting ? 'opacity-50' : ''}
														title={deleting ? 'Deleting...' : 'Delete'}
														onClick={() => handleDelete(issue.id)}
														disabled={deleting}
													/>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
									)}
								</TableCell>
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={7} className='h-24 text-center'>
								No records found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
