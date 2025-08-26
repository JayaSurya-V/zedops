import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui';
import axios from 'axios';
import { Project } from '@/interface/projectmanagement.interface';
import { useProjectStore } from '@/stores';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { Loader2 } from 'lucide-react'; // Add loader import

interface Person {
	id: number;
	name: string;
	email: string;
}

interface AssignedProject {
	id: number;
	project_id: number;
	dynamic_forms_id: number;
}

export default function SelectProjectList({
	selectedTemplateId,
	existingProjectIds,
	setOpen,
	type,
}: {
	selectedTemplateId?: number;
	existingProjectIds?: number[];
	setOpen?: (open: boolean) => void;
	type?: string;
}) {
	const { setProjectsAssignToSurvey } = useProjectStore();
	const [selectedProjects, setSelectedProjects] = useState<number[]>(existingProjectIds ? existingProjectIds : []);
	const [projects, setProjects] = useState<Project[]>([]);
	const [assignedProjects, setAssignedProjects] = useState<AssignedProject[]>([]);
	const [enableSave, setEnableSave] = useState(false);
	const [loading, setLoading] = useState(true); // Set loading state to true initially

	const toggleSelect = (id: number) => {
		const existing = new Set(selectedProjects);
		if (existing.has(id)) {
			existing.delete(id);
		} else {
			existing.add(id);
		}
		setSelectedProjects(Array.from(existing));
		setEnableSave(true);
	};

	useEffect(() => {
		const fetchUsers = async () => {
			try {
				const start = 0;
				const limit = 10;
				const urls = {
					survey: `/survey-assigned-projects-list?limit=${start}-${limit}`,
					inspection: `/projects/all?limit=0-10`,
					material_request_template: `/projects/all?limit=0-10`,
				}[type as 'survey' | 'inspection' | 'material_request_template'];
				const response = await axios.get(urls);
				if (response.data && type === 'survey') {
					setProjects(response.data.projects);
					setAssignedProjects(response.data.assignedProjects);
				}
				if (response.data && type === 'inspection') {
					setProjects(response.data.data);
				}
				if (response.data && type === 'material_request_template') {
					setProjects(response.data.data);
				}
			} catch (error) {
				console.error('Error fetching users:', error);
			} finally {
				setLoading(false);
			}
		};
		fetchUsers();
	}, [type]);

	const handleSubmit = () => {
		const selectedProject = projects
			.filter(project => selectedProjects.includes(project.id))
			.map(project => project.id);
		const urls = {
			survey: 'assign-survey-template',
			inspection: 'settings.assign-project',
			material_request_template: 'settings.request-type.assign-project',
		}[type as 'survey' | 'inspection' | 'material_request_template'];

		const previousCount = existingProjectIds?.length ?? 0;
		const currentCount = selectedProject.length;

		router.post(
			route(urls),
			{ selectedProject, selectedTemplateId },
			{
				onBefore: () => {
					setLoading(true);
				},
				onSuccess: () => {
					setProjectsAssignToSurvey(selectedProject);
					if (currentCount > previousCount) {
						Toast.success('Project assigned successfully');
					} else if (currentCount < previousCount) {
						Toast.success('Project unassigned successfully');
					} else {
						Toast.success('Project assignment updated');
					}
				},
				onError: () => {
					Toast.error('Failed to update project assignment');
				},
				onFinish: () => {
					setOpen && setOpen(false);
					setLoading(false);
				},
			}
		);
	};

	const isAlreadyAssigned = (project: Project) => {
		return assignedProjects.some(
			assignedProject =>
				assignedProject.project_id === project.id && assignedProject.dynamic_forms_id === selectedTemplateId
		)
			? false
			: assignedProjects.some(assignedProject => assignedProject.project_id === project.id);
	};

	return (
		<>
			<ul
				role='list'
				className='shadow-xs m-4 divide-y divide-gray-100 overflow-hidden bg-white ring-1 ring-gray-900/5 sm:rounded-lg'
			>
				<div className='border-b border-gray-200 shadow-sm'>
					<div className='relative'>
						<Search className='absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
						<input
							id='text'
							name='text'
							type='text'
							placeholder='Search for projects..'
							aria-label='text'
							className='w-full rounded-md border-none bg-white px-3 py-4 pl-12 text-sm text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 md:w-64'
						/>
					</div>
				</div>

				{loading ? (
					<li className='py-4 text-center'>
						<Loader2 className='mx-auto h-6 w-6 animate-spin text-gray-500' />
					</li>
				) : // Display projects if available, otherwise show "No Project Found"
				projects.length > 0 ? (
					projects?.map(project => {
						const isAssigned = type === 'survey' ? isAlreadyAssigned(project) : false;
						return (
							<li
								key={project.id}
								className={`relative flex justify-between gap-x-6 px-4 py-2 sm:px-6 ${isAssigned ? 'opacity-50' : ''}`}
							>
								<div className='flex min-w-0 gap-x-4'>
									<div className='min-w-0 flex-auto'>
										<p className='text-sm font-semibold text-gray-900'>{project?.project_id}</p>
										<p className='truncate text-xs text-gray-500'>{project?.project_name}</p>
									</div>
								</div>
								<div className='flex shrink-0 items-center gap-x-4'>
									<Checkbox
										checked={selectedProjects.includes(project?.id)}
										onCheckedChange={() => toggleSelect(project?.id)}
										disabled={isAssigned}
									/>
								</div>
							</li>
						);
					})
				) : (
					<p className='text-center text-sm'>No Project found</p>
				)}
			</ul>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				{enableSave && (
					<Button variant='default' className='w-full capitalize' onClick={handleSubmit} disabled={loading}>
						{loading ? 'Saving...' : 'Save'}
					</Button>
				)}
			</div>
		</>
	);
}
