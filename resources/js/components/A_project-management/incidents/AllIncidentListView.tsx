import React, { useState } from 'react';
import { Filter, CircleCheck, CircleX, Loader2, EyeIcon, Download } from 'lucide-react';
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
import { router } from '@inertiajs/react';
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
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import { Incident } from '@/interface/incident.interface';
import { Toast } from '@/utils/toast';
import Pagination from '@/components/A_shared/Pagination';
import { useProjectStore } from '@/stores';
import { cn } from '@/lib/utils';

const getStatusColor = (status: string): string => {
	const colors: Record<string, string> = {
		Open: 'bg-green-800 text-white',
		Closed: 'bg-destructive text-white',
		No: 'bg-yellow-500 text-white',
	};
	return colors[status] || 'bg-gray-100 text-gray-800';
};

interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

export default function IncidentReportTable({ incidents, auth }: { incidents: Incident[]; auth: Auth }) {
	const [searchQuery, setSearchQuery] = React.useState('');
	const { selectedProject } = useProjectStore();
	const [filteredIncidents, setFilteredIncidents] = React.useState<Incident[]>(incidents);
	const [currentPage, setCurrentPage] = React.useState(1);
	const [isOpenAlert, setIsOpenAlert] = React.useState<number | null>(null);
	const [isLoading, setIsLoading] = useState<{
		delete: boolean;
		search: boolean;
		edit: Record<number, boolean>;
	}>({
		delete: false,
		search: false,
		edit: {},
	});
	const isReadOnly = auth.user.permissions.includes('incident.read-only');

	React.useEffect(() => {
		setIsLoading(prev => ({ ...prev, search: true }));
		const filtered = incidents.filter(incident => {
			const searchQueryArray = searchQuery
				.toLowerCase()
				.split(' ')
				.filter(query => query !== '');
			return searchQueryArray.every(query =>
				[
					incident.project?.project_name.toLowerCase(),
					incident.incident_name.toLowerCase(),
					incident.incident_date.toLowerCase(),
				].some(column => column.includes(query))
			);
		});
		setFilteredIncidents(filtered);
		setCurrentPage(1);
		setIsLoading(prev => ({ ...prev, search: false }));
	}, [searchQuery]);

	React.useEffect(() => {
		if (selectedProject?.id) {
			filterByProject(selectedProject.id);
		}
	}, [selectedProject?.id]);

	const filterByStatus = (status: string) => {
		setFilteredIncidents(incidents.filter(incident => incident.status === status));
		setCurrentPage(1);
	};

	const filterByProject = (projectId: number) => {
		setFilteredIncidents(incidents.filter(incident => incident.project?.id === projectId));
		setCurrentPage(1);
	};

	const handleDelete = (id: number) => {
		setIsLoading(prev => ({ ...prev, delete: true }));
		router.delete(`/project-management/incidents/${id}`, {
			onSuccess: () => {
				Toast.success('Incident deleted successfully');
				setIsOpenAlert(null);
				setFilteredIncidents(prev => prev.filter(incident => incident.id !== id));
			},
			onError: () => {
				Toast.error('Failed to delete incident');
			},
			onFinish: () => {
				setIsLoading(prev => ({ ...prev, delete: false }));
			},
		});
	};

	const handleEdit = (id: number) => {
		setIsLoading(prev => ({
			...prev,
			edit: { ...prev.edit, [id]: true }, // Set only current row to loading
		}));

		router.visit(`/project-management/incidents/edit-view/${id}`, {
			onFinish: () => {
				setIsLoading(prev => ({
					...prev,
					edit: { ...prev.edit, [id]: false }, // Reset only current row
				}));
			},
		});
	};

	const uniqueProjects = (incidents: Incident[]) =>
		incidents?.reduce((unique, incident) => {
			const isNotUnique = unique?.some(u => u.project?.id === incident.project?.id);
			return isNotUnique ? unique : [...unique, incident];
		}, [] as Incident[]);
	const handleDownload = (id: number | string) => {
		window.open(route('reports.generate-incident', { id: id }), '_blank');
	};

	return (
		<div className='space-y-4'>
			<div className='flex items-center space-x-3'>
				<div className='relative w-[300px]'>
					<Input
						placeholder='Search incidents...'
						value={searchQuery}
						onChange={e => setSearchQuery(e.target.value)}
						className='w-full'
						disabled={isLoading.search}
					/>
					{isLoading.search && (
						<div className='absolute right-3 top-1/2 -translate-y-1/2'>
							<Loader2 className='h-4 w-4 animate-spin text-gray-500' />
						</div>
					)}
				</div>
				{/* <DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant='outline'>
							<Filter className='mr-2 h-4 w-4' />
							Filter Status
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent>
						{incidents?.length > 0 ? (
							uniqueProjects(incidents).map(incident => (
								<DropdownMenuItem key={incident.project?.id} onClick={() => filterByStatus(incident.status)}>
									{incident.status}
								</DropdownMenuItem>
							))
						) : (
							<DropdownMenuItem className='text-center text-xs text-muted-foreground'>No Status</DropdownMenuItem>
						)}
					</DropdownMenuContent>
				</DropdownMenu> */}
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<div
							onClick={() => {
								if (!!selectedProject?.id) {
									return;
								}
							}}
							className={cn('inline-block', !!selectedProject?.id && 'pointer-events-none opacity-60')}
						>
							<Button variant='outline'>
								<Filter className='mr-2 h-4 w-4' />
								Filter Project
							</Button>
						</div>
					</DropdownMenuTrigger>

					<DropdownMenuContent>
						<DropdownMenuItem
							onClick={() => setFilteredIncidents(incidents)}
							disabled={auth.user.permissions.includes('incident.read-only') || !!selectedProject?.id}
						>
							All Projects
						</DropdownMenuItem>

						{incidents?.length > 0 ? (
							uniqueProjects(incidents).map(project => (
								<DropdownMenuItem
									key={project.project?.id}
									onClick={() => filterByProject(project.project?.id)}
									disabled={
										auth.user.permissions.includes('incident.read-only') || !!selectedProject?.id
									}
								>
									{project.project?.project_name}
								</DropdownMenuItem>
							))
						) : (
							<DropdownMenuItem className='text-center text-xs text-muted-foreground'>
								No project
							</DropdownMenuItem>
						)}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
			<div className='rounded-md border'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Incident Date</TableHead>
							<TableHead>Incident Name</TableHead>
							<TableHead>Project ID</TableHead>
							<TableHead>Recordable</TableHead>
							<TableHead>Injury Type</TableHead>
							<TableHead>Created At</TableHead>
							<TableHead>Created By</TableHead>
							<TableHead>Status</TableHead>
							<TableHead className='text-right'>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{filteredIncidents.map((incident, index) => (
							<TableRow key={index}>
								<TableCell>
									{new Intl.DateTimeFormat('en-US', {
										year: 'numeric',
										month: 'short',
										day: '2-digit',
										hour12: true,
									}).format(new Date(incident?.incident_date))}
								</TableCell>
								<TableCell>{incident?.incident_name}</TableCell>
								<TableCell>{incident?.project?.project_name}</TableCell>
								<TableCell>
									{incident.recordable ? (
										<CircleCheck className={'h-4 w-4 text-green-700'} />
									) : (
										<CircleX className={'h-4 w-4 text-destructive'} />
									)}
								</TableCell>
								<TableCell>{incident.illness_injury_type}</TableCell>
								<TableCell>{incident.created_at}</TableCell>
								<TableCell>{incident.created_by}</TableCell>
								<TableCell>
									<Badge className={getStatusColor(incident.status)}>{incident.status}</Badge>
								</TableCell>
								<TableCell className='ml-auto flex space-x-4 text-right'>
									<div className='ml-auto flex space-x-3'>
										<Download
											onClick={() => handleDownload(incident.id)}
											className='h-5 w-5 cursor-pointer text-gray-500'
										/>
										{isLoading.edit[incident.id] ? (
											<Loader2 className='h-5 w-5 animate-spin text-gray-500' />
										) : isReadOnly ? (
											<EyeIcon
												onClick={() => handleEdit(incident.id)}
												className='h-5 w-5 cursor-pointer text-gray-500'
											/>
										) : (
											<PencilSquareIcon
												onClick={() => handleEdit(incident.id)}
												className='h-5 w-5 cursor-pointer text-gray-500'
											/>
										)}
										{!isReadOnly && (
											<AlertDialog
												open={isOpenAlert == incident.id}
												onOpenChange={() => setIsOpenAlert(incident.id)}
											>
												<AlertDialogTrigger asChild>
													<TrashIcon className={'h-5 w-5 cursor-pointer text-gray-500'} />
												</AlertDialogTrigger>
												<AlertDialogContent>
													<AlertDialogHeader>
														<AlertDialogTitle>Are you sure?</AlertDialogTitle>
														<AlertDialogDescription>
															This action cannot be undone. It will permanently remove
															this incident.
														</AlertDialogDescription>
													</AlertDialogHeader>
													<AlertDialogFooter>
														<AppOutlineButton
															className={isLoading.delete ? 'opacity-50' : ''}
															disabled={isLoading.delete}
															title='Cancel'
															onClick={() => setIsOpenAlert(null)}
														/>
														<div className='flex items-center'>
															<AppButtonSolid
																className={isLoading.delete ? 'opacity-50' : ''}
																title={isLoading.delete ? 'Deleting...' : 'Delete'}
																onClick={() => handleDelete(incident.id)}
																disabled={isLoading.delete}
															/>
														</div>
													</AlertDialogFooter>
												</AlertDialogContent>
											</AlertDialog>
										)}
									</div>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>

				<Pagination baseUrl='/project-management/incidents' totalItems={incidents.length} />
			</div>
		</div>
	);
}
