import { EllipsisVertical, EyeIcon, Search, SquareArrowOutUpRight } from 'lucide-react';
import TooltipWrapper from '@/components/A_shared/TooltipWrapper';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import AppTable from '@/components/A_shared/AppTable';
import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowUpDown, MoreHorizontal, Eye, Edit, Trash, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { Project } from '@/interface/projectmanagement.interface';
import { useProjectStore } from '@/stores/projectStore';
import { usePage, router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import AppOutlineButton from '../A_shared/AppOutlineButton';
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import AppButtonSolid from '../A_shared/AppSolidButton';
import { format } from 'date-fns';

const getStatusColor = (status: string) => {
	const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1);
	const colors = {
		Pending: 'bg-amber-100 text-amber-900 border-amber-200',
		Bidding: 'bg-sky-100 text-sky-900 border-sky-200',
		Submittal: 'bg-violet-100 text-violet-900 border-violet-200',
		Unscheduled: 'bg-slate-100 text-slate-900 border-slate-200',
		Started: 'bg-emerald-100 text-emerald-900 border-emerald-200',
		Completed: 'bg-teal-100 text-teal-900 border-teal-200',
	};
	return colors[capitalizedStatus as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
};

export default function ProjectListView({ projects }: { projects: Project[] }) {
	const { setProjectName } = useProjectStore();
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				permissions: string[];
			};
		};
	};

	// If user has no project permissions, return null
	if (auth.user.permissions.includes('projects.none')) {
		return null;
	}

	// Check if user has read-only permissions
	const isReadOnly = auth.user.permissions.includes('projects.read-only');

	const [searchQuery, setSearchQuery] = React.useState('');
	const [filteredProjects, setFilteredProjects] = React.useState(projects);
	const [enableAlert, setEnableAlert] = useState<string | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [sortConfig, setSortConfig] = React.useState<{
		key: keyof Project;
		direction: 'asc' | 'desc';
	}>({ key: 'project_name', direction: 'asc' });
	const [currentPage, setCurrentPage] = React.useState(1);
	const itemsPerPage = 10;

	React.useEffect(() => {
		const filtered = projects.filter(
			project =>
				project.project_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
				project.project_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
				false
		);
		setFilteredProjects(filtered);
		setCurrentPage(1); // Reset to first page when filtering
	}, [searchQuery, projects]);

	const handleSort = (key: keyof Project) => {
		const direction = sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc';
		setSortConfig({ key, direction });

		const sorted = [...filteredProjects].sort((a, b) => {
			const aVal = a[key];
			const bVal = b[key];

			if (!aVal && !bVal) return 0;
			if (!aVal) return 1;
			if (!bVal) return -1;

			if (aVal < bVal) return direction === 'asc' ? -1 : 1;
			if (aVal > bVal) return direction === 'asc' ? 1 : -1;
			return 0;
		});
		setFilteredProjects(sorted);
	};

	// Pagination calculations

	const startIndex = (currentPage - 1) * itemsPerPage;
	const endIndex = startIndex + itemsPerPage;

	const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
	const currentProjects = filteredProjects.slice(startIndex, endIndex);
	const { url } = usePage();

	// Parse query parameters
	const queryParams = new URLSearchParams(url.split('?')[1] || '');
	const page = parseInt(queryParams.get('page') || '1', 10);
	const from = (page - 1) * itemsPerPage;
	const to = from + itemsPerPage;

	// Pagination range for next/prev buttons
	const nextPage = page + 1;
	const nextFrom = from + itemsPerPage;
	const nextTo = to + itemsPerPage;

	const prevPage = page > 1 ? page - 1 : 1;
	const prevFrom = from - itemsPerPage >= 0 ? from - itemsPerPage : 0;
	const prevTo = prevFrom + itemsPerPage;

	const handleDeleteProject = (id: number) => {
		router.delete(route('project.delete', id), {
			onSuccess: () => {
				Toast.success('Project deleted successfully');
			},
			onError: () => {
				Toast.error('Failed to delete project');
			},
			onFinish: () => {
				setIsDeleting(false);
				setEnableAlert(null);
			},
		});
	};

	return (
		<div className='space-y-4'>
			<div className='flex items-center justify-between'>
				<div className='flex gap-4'>
					<Input
						placeholder='Search projects...'
						value={searchQuery}
						onChange={e => setSearchQuery(e.target.value)}
						className='w-[300px]'
					/>
					{!isReadOnly && (
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant='outline'>
									<Filter className='mr-2 h-4 w-4' />
									Filter
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent>
								<DropdownMenuItem
									onClick={() => setFilteredProjects(projects.filter(p => p.status !== 'completed'))}
								>
									Active Projects
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => setFilteredProjects(projects.filter(p => p.status === 'completed'))}
								>
									Completed Projects
								</DropdownMenuItem>
								<DropdownMenuItem onClick={() => setFilteredProjects(projects)}>
									All Projects
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					)}
				</div>
			</div>

			<div className='rounded-md border'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead onClick={() => handleSort('project_id')} className='cursor-pointer'>
								Project ID
								<ArrowUpDown className='ml-2 inline h-4 w-4' />
							</TableHead>
							<TableHead onClick={() => handleSort('start_date')} className='cursor-pointer'>
								Start Date
								<ArrowUpDown className='ml-2 inline h-4 w-4' />
							</TableHead>
							<TableHead onClick={() => handleSort('project_name')} className='cursor-pointer'>
								Project Name
								<ArrowUpDown className='ml-2 inline h-4 w-4' />
							</TableHead>
							<TableHead onClick={() => handleSort('customer')} className='cursor-pointer'>
								Clients
								<ArrowUpDown className='ml-2 inline h-4 w-4' />
							</TableHead>
							<TableHead onClick={() => handleSort('status')} className='cursor-pointer'>
								Status
								<ArrowUpDown className='ml-2 inline h-4 w-4' />
							</TableHead>

							<TableHead onClick={() => handleSort('created_by')} className='cursor-pointer'>
								Created By
								<ArrowUpDown className='ml-2 inline h-4 w-4' />
							</TableHead>
							<TableHead className='inline-flex items-center text-right'>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{currentProjects.length > 0 ? (
							currentProjects.map(project => (
								<TableRow key={project.id}>
									<TableCell
										className='cursor-pointer font-medium hover:text-primary hover:underline'
										onClick={() => {
											setProjectName(project.project_name);
											router.get(route('project-details', project.project_id));
										}}
									>
										{project.project_id || '-'}
									</TableCell>
									{project.start_date ? (
										<TableCell>{format(project?.start_date || '', 'PPP')}</TableCell>
									) : (
										<TableCell className='text-center'>-</TableCell>
									)}
									<TableCell
										className='cursor-pointer font-medium hover:text-primary hover:underline'
										onClick={() => {
											setProjectName(project.project_name);
											router.get(route('project-details', project.project_id));
										}}
									>
										{project.project_name || '-'}
									</TableCell>
									<TableCell>{project.customer?.name || '-'}</TableCell>
									<TableCell>
										<Badge className={`capitalize ${getStatusColor(project.status || '')}`}>
											{project?.status}
										</Badge>
									</TableCell>
									<TableCell>{project.created_by}</TableCell>
									<TableCell className='text-right'>
										<div className='flex gap-2'>
											{!isReadOnly && (
												<>
													<div
														className='inline-flex cursor-pointer items-center'
														onClick={() =>
															router.get(
																`/project-management/${project.project_id}/edit-project`
															)
														}
													>
														<PencilSquareIcon className='h-5 w-5 text-gray-500' />
													</div>
													<div
														className='inline-flex cursor-pointer items-center'
														onClick={() => {
															setProjectName(project.project_name);
															router.get(`/project-management/${project.project_id}`);
														}}
													>
														<EyeIcon className='h-5 w-5 text-gray-500' />
													</div>
													<AlertDialog
														open={enableAlert === project.id.toString()}
														onOpenChange={() => setEnableAlert(project.id.toString())}
													>
														<AlertDialogTrigger asChild>
															<div className='inline-flex cursor-pointer items-center'>
																<TrashIcon className='h-5 w-5 text-gray-500' />
															</div>
														</AlertDialogTrigger>
														<AlertDialogContent>
															<AlertDialogHeader>
																<AlertDialogTitle>
																	Are you absolutely sure?
																</AlertDialogTitle>
																<AlertDialogDescription>
																	This action cannot be undone. This will permanently
																	delete the project.
																</AlertDialogDescription>
															</AlertDialogHeader>
															<AlertDialogFooter>
																<AppOutlineButton
																	title='Cancel'
																	onClick={() => setEnableAlert(null)}
																/>
																<AppButtonSolid
																	title={
																		isDeleting ? 'Deleting...' : 'Delete Project'
																	}
																	onClick={() => handleDeleteProject(project.id)}
																	disabled={isDeleting}
																	className={isDeleting ? 'opacity-50' : ''}
																/>
															</AlertDialogFooter>
														</AlertDialogContent>
													</AlertDialog>
												</>
											)}
										</div>
									</TableCell>
								</TableRow>
							))
						) : (
							<TableRow key='no-data'>
								<TableCell colSpan={7} className='h-24 text-center'>
									No projects found
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>

			{/* Pagination Controls */}
			<div className='flex items-center justify-between'>
				<div />
				<div className='flex items-center space-x-2'>
					<div className='text-sm font-medium'>
						<span className='text-muted-foreground'>
							Per Page {from}–{to}
						</span>
					</div>
					<Button
						variant='outline'
						size='icon'
						onClick={() =>
							router.visit(
								`/project-management/all-projects?limit=${prevFrom}-${prevTo}&page=${prevPage}`
							)
						}
						disabled={page <= 1}
					>
						<ChevronLeft className='h-4 w-4' />
					</Button>
					<Button
						variant='outline'
						size='icon'
						onClick={() =>
							router.visit(
								`/project-management/all-projects?limit=${nextFrom}-${nextTo}&page=${nextPage}`
							)
						}
						disabled={currentProjects.length < itemsPerPage}
					>
						<ChevronRight className='h-4 w-4' />
					</Button>
				</div>
			</div>
		</div>
	);
}
