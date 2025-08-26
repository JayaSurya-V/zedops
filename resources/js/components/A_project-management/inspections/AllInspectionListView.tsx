import { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Check, Download, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CommandItem } from '@/components/ui/command';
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
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import axios from 'axios';
import Pagination from '@/components/A_shared/Pagination';
import { useProjectStore } from '@/stores';
import SelectDropDown from '@/components/A_shared/SelectDropDown';

interface Project {
	id: number;
	project_name: string;
}

interface Inspection {
	id: number;
	name: string;
	project_id?: number;
	project_name: string;
	description: string;
	inspection_type: string;
	created_at: string;
	updated_at: string;
	creator: string;
}

interface Props {
	inspections: { data: Inspection[] };
	auth: {
		user: {
			id: number;
			name: string;
			email: string;
			permissions: string[];
			company_id: number;
			roles: string[];
		};
	};
}

export default function InspectionReportTable({ inspections, auth }: Props) {
	if (auth.user.permissions.includes('inspection.none')) return null;

	const isReadOnly = auth.user.permissions.includes('inspection.read-only');

	const { selectedProject } = useProjectStore();
	const [searchQuery, setSearchQuery] = useState('');
	const [filteredInspections, setFilteredInspections] = useState<Inspection[]>(inspections?.data || []);
	const [open, setOpen] = useState<number | null>(null);
	const [deleting, setDeleting] = useState<number | null>(null);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [openProject, setOpenProject] = useState(false);
	const [projectValue, setProjectValue] = useState<string | null>(null);
	const [projects, setProjects] = useState<{ label: string; value: string; id: string }[]>([]);
	const isDropdownDisabled = auth.user.permissions.includes('inspection.read-only') || !!selectedProject?.id;

	useEffect(() => {
		const fetchProjects = async () => {
			try {
				const response = await axios.get('/projects/all?limit=0-10');

				if (response.data?.status && response.data?.data) {
					const formatted = response.data.data.map((project: any) => ({
						label: project.project_name,
						value: project.project_name.toString(),
						id: project.id.toString(),
					}));
					setProjects(formatted);
				}
			} catch (err) {
				console.error('Error fetching projects:', err);
			}
		};
		fetchProjects();
	}, []);

	useEffect(() => {
		if (selectedProject?.id) {
			setProjectValue(selectedProject.id.toString());
		}
	}, [selectedProject?.id]);

	useEffect(() => {
		const filtered = inspections?.data.filter(inspection => {
			const matchesSearch =
				(inspection.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
				(inspection.project_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
				(inspection.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
				(inspection.inspection_type || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
				inspection.updated_at.toLowerCase().includes(searchQuery.toLowerCase());

			const matchesProject = !projectValue || inspection.project_id?.toString() === projectValue;

			return matchesSearch && matchesProject;
		});

		setFilteredInspections(filtered);
	}, [searchQuery, projectValue, inspections]);

	const deleteInspection = (id: number) => {
		setDeleting(id);
		router.delete(`/project-management/inspections/${id}`, {
			onSuccess: () => Toast.success('Inspection deleted successfully'),
			onError: () => Toast.error('Failed to delete inspection'),
			onFinish: () => setDeleting(null),
		});
	};

	const handleEdit = (id: number) => {
		setEditingId(id);
		router.visit(`/project-management/inspections/edit/${id}`, {
			onFinish: () => setEditingId(null),
		});
	};

	const handleDownload = (id: number | string) => {
		window.open(route('reports.generate-inspection', { id: id }), '_blank');
	};

	return (
		<div className='space-y-4'>
			<div className='flex items-center space-x-3'>
				<Input
					placeholder='Search inspections...'
					value={searchQuery}
					onChange={e => setSearchQuery(e.target.value)}
					className='w-[300px]'
				/>
				<div className={cn(isDropdownDisabled && 'pointer-events-none opacity-60')}>
					<SelectDropDown
						optionsGroups={
							<>
								{projects.map(project => (
									<CommandItem
										key={project.label}
										value={project.id}
										onSelect={currentValue => {
											const isSame = currentValue === projectValue;
											setProjectValue(isSame ? null : currentValue);
											setOpenProject(false);
										}}
										className='flex items-center gap-2'
									>
										<span className='block max-w-[200px] truncate'>{project.label}</span>
										<Check
											className={cn(
												'ml-auto',
												projectValue === project.id ? 'opacity-100' : 'opacity-0'
											)}
										/>
									</CommandItem>
								))}
							</>
						}
						selectedOption={
							<div className='max-w-[200px] overflow-hidden truncate whitespace-nowrap'>
								{projectValue ? projects.find(p => p.id === projectValue)?.label : 'Select project...'}
							</div>
						}
					/>
				</div>
			</div>

			<div className='rounded-md border capitalize'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Name</TableHead>
							<TableHead>Project Name</TableHead>
							<TableHead>Inspection Type</TableHead>
							<TableHead>Created at</TableHead>
							<TableHead>Created by</TableHead>
							{!isReadOnly && <TableHead className='text-right'>Actions</TableHead>}
						</TableRow>
					</TableHeader>
					<TableBody>
						{filteredInspections?.map(inspection => (
							<TableRow key={inspection.id}>
								<TableCell>{inspection.name}</TableCell>
								<TableCell>{inspection.project_name}</TableCell>
								<TableCell>
									<Badge>{inspection.inspection_type}</Badge>
								</TableCell>
								<TableCell>{inspection.created_at}</TableCell>
								<TableCell>{inspection.creator}</TableCell>
								{!isReadOnly && (
									<TableCell className='text-right'>
										<div className='flex justify-end space-x-2'>
											<Download
												onClick={() => handleDownload(inspection.id)}
												className='h-5 w-5 cursor-pointer text-gray-500'
											/>
											{editingId === inspection.id ? (
												<Loader2 className='h-5 w-5 animate-spin text-gray-500' />
											) : (
												<PencilSquareIcon
													onClick={() => handleEdit(inspection.id)}
													className='h-5 w-5 cursor-pointer text-gray-500'
												/>
											)}

											<AlertDialog
												open={open === inspection.id}
												onOpenChange={() => setOpen(inspection.id)}
											>
												<AlertDialogTrigger asChild>
													<TrashIcon className='h-5 w-5 cursor-pointer text-gray-500' />
												</AlertDialogTrigger>
												<AlertDialogContent>
													<AlertDialogHeader>
														<AlertDialogTitle>Are you sure?</AlertDialogTitle>
														<AlertDialogDescription>
															This action cannot be undone. It will permanently remove
															this inspection.
														</AlertDialogDescription>
													</AlertDialogHeader>
													<AlertDialogFooter>
														<AppOutlineButton
															disabled={deleting === inspection.id}
															className={deleting === inspection.id ? 'opacity-50' : ''}
															title='Cancel'
															onClick={() => setOpen(null)}
														/>
														<AppButtonSolid
															disabled={deleting === inspection.id}
															className={deleting === inspection.id ? 'opacity-50' : ''}
															title={
																deleting === inspection.id ? 'Deleting...' : 'Delete'
															}
															onClick={() => deleteInspection(inspection.id)}
														/>
													</AlertDialogFooter>
												</AlertDialogContent>
											</AlertDialog>
										</div>
									</TableCell>
								)}
							</TableRow>
						))}
					</TableBody>
				</Table>
				<Pagination baseUrl='/project-management/inspections' totalItems={filteredInspections.length} />
			</div>
		</div>
	);
}
