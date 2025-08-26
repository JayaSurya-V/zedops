import { ChevronRightIcon } from '@heroicons/react/24/outline';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { router, usePage } from '@inertiajs/react';
import { useProjectStore } from '@/stores';

interface Customer {
	id: number;
	name: string;
}

interface Project {
	id: number;
	project_id: string;
	project_name: string;
	status: string;
	customer_id: number;
	type: string;
	start_date: string | null;
	end_date: string | null;
	estimation: number | null;
	time_zone: string | null;
	created_by: number;
	updated_by: number;
	created_at: string;
	updated_at: string;
	customer: Customer;
}
import { Input } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader, ErrorMessage } from '@/components/A_shared/loader';
import { Loader2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { UserGroupIcon } from '@heroicons/react/24/solid';

// Helper function to determine custom badge styles based on status
const getStatusBadgeStyle = (status: string): string => {
	switch (status.toLowerCase()) {
		case 'completed':
			return 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20';
		case 'started':
			return 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20';
		case 'unscheduled':
			return 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20';
		default:
			return 'bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-600/20';
	}
};

// Helper function to determine custom badge styles based on project type
const getTypeBadgeStyle = (type: string): string => {
	switch (type.toLowerCase()) {
		case 'public works':
			return 'bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-600/20';
		default:
			return 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20';
	}
};

export default function ProjectListDrawer({ type, setOpen }: { setOpen: (open: boolean) => void; type?: string }) {
	const { auth } = usePage().props as unknown as { auth: { user: { id: number } } };
	const [projects, setProjects] = useState<Project[]>([]);
	const [loading, setLoading] = useState<boolean>(true);
	const [error, setError] = useState<string | null>(null);
	const [searchTerm, setSearchTerm] = useState<string>('');
	const { setSelectedProject, selectedProject } = useProjectStore();
	const [loadingProjectId, setLoadingProjectId] = useState<string | null>(null);

	useEffect(() => {
		const fetchProjects = async () => {
			try {
				setLoading(true);
				const response = await axios.get('/projects/all?limit=0-10');

				if (response.data && response.data.status && response.data.data) {
					setProjects(response.data.data);
				}
				setLoading(false);
			} catch (err) {
				console.error('Error fetching projects:', err);
				setError('Failed to load projects. Please try again later.');
				setLoading(false);
			}
		};

		fetchProjects();
	}, []);

	// Filter projects based on search term
	const filteredProjects = projects.filter(project =>
		project.project_name.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const handleProjectSelect = (id: string) => {
		setLoadingProjectId(id);
		router.visit(`/projects/${id}`, {
			onFinish: () => {
				setLoadingProjectId(null);
				setOpen(false);
			},
		});
	};

	return (
		<div className='flex h-[100dvh] flex-col'>
			{/* Search input */}
			<div className='sticky top-0 z-10 border-b bg-white'>
				<div className='relative'>
					<Input
						placeholder='Search for projects'
						aria-label='text'
						value={searchTerm}
						className='w-full rounded-md border-none'
						onChange={e => setSearchTerm(e.target.value)}
					/>
				</div>
			</div>

			{/* Project list with Shadcn ScrollArea */}

			<div className='flex-1 overflow-hidden'>
				<ScrollArea className='h-full'>
					{loading ? (
						<Loader />
					) : error ? (
						<ErrorMessage message={error} />
					) : (
						<ul role='list' className='cursor-pointer divide-y divide-gray-200'>
							{filteredProjects.length > 0 ? (
								filteredProjects.map(project => (
									<li
										key={project.id}
										className='relative flex items-center justify-between px-4 py-4 hover:bg-gray-100'
										onClick={() => {
											if (type === 'daily_log') {
												handleProjectSelect(project?.project_id);
											} else {
												let selectedProjectData;
												if (selectedProject?.id === project.id) {
													selectedProjectData = {
														id: null,
														project_name: '',
														project_id: '',
													};
													localStorage.removeItem(`selected_project_${auth.user.id}`);
												} else {
													selectedProjectData = {
														id: project?.id,
														project_name: project?.project_name,
														project_id: project?.project_id,
													};
													localStorage.setItem(
														`selected_project_${auth.user.id}`,
														JSON.stringify(selectedProjectData)
													);
													router.visit(route('dashboard'));
												}
												setSelectedProject(selectedProjectData);
												setOpen(false);
											}
										}}
									>
										<div className='flex flex-col'>
											<p className='text-sm font-semibold text-gray-900'>
												{project.project_name}
											</p>

											<div className='mt-1 flex gap-x-2 text-xs capitalize text-gray-500'>
												<Badge
													variant='outline'
													className={`${getTypeBadgeStyle(project.type)}`}
												>
													{project.type}
												</Badge>
												<Badge
													variant='outline'
													className={`${getStatusBadgeStyle(project.status)}`}
												>
													{project?.status && project?.status}
												</Badge>
											</div>
											<p className='mt-1 inline-flex items-center gap-x-1 text-xs text-gray-500'>
												<UserGroupIcon className='size-4' />{' '}
												{project.customer?.name || 'No client'}
											</p>
										</div>

										<div className='flex items-center gap-x-4'>
											<div className='flex flex-col items-end'>
												<p className='text-xs text-gray-500'>{project.project_id}</p>
												<p className='text-xs text-gray-500'>
													{project.start_date
														? new Date(project.start_date).toLocaleDateString()
														: 'No start date'}
												</p>
											</div>
											{loadingProjectId === project.project_id ? (
												<Loader2 className='h-4 w-4 animate-spin' />
											) : (
												<>
													{type === 'daily_log' ? (
														<ChevronRightIcon
															aria-hidden='true'
															className='size-5 flex-none text-gray-400'
														/>
													) : (
														<Checkbox
															checked={selectedProject?.id === project.id}
															onCheckedChange={() => {}}
															className='h-4 w-4 rounded text-primary focus:ring-primary'
														/>
													)}
												</>
											)}
										</div>
										{/* <div className='flex items-center gap-x-4'>
								<div className='relative h-2 w-16 overflow-hidden rounded-full bg-gray-200'>
									<div
										className={`h-full rounded-full ${project.progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
										style={{ width: `${project.progress}%` }}
									/>
								</div>
								<span className='text-xs text-gray-500'>{project.progress}%</span>
								<ChevronRightIcon aria-hidden='true' className='size-5 flex-none text-gray-400' />
							</div> */}
									</li>
								))
							) : (
								<li className='px-6 py-4 text-center text-gray-500'>
									No projects found matching your search.
								</li>
							)}
						</ul>
					)}
				</ScrollArea>
			</div>
		</div>
	);
}
