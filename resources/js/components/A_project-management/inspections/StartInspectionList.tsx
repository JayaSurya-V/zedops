import React, { useEffect } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import { router, usePage } from '@inertiajs/react';
import { Project } from '@/interface/projectmanagement.interface';
import axios from 'axios';
import { useProjectStore } from '@/stores';

export type InspectionTemplate = {
	id: number;
	name: string;
	description: string;
	type: string;
	enabled: boolean;
	created_by: string;
	updated_by: string;
	created_at: string;
	updated_at: string;
};

export default function StartInspectionList() {
	const { selectedProject } = useProjectStore();
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				id: number;
				permissions: string[];
			};
		};
	};

	const permissions = auth?.user?.permissions || [];

	if (permissions.includes('inspection.none')) {
		return null;
	}

	const isReadOnly = permissions.includes('inspection.read-only');

	const [openProject, setOpenProject] = React.useState(false);
	const projectInitialValue = JSON.parse(
		localStorage.getItem(`project_management_start_inspection_project_${auth?.user?.id}`) ||
			'{"name": "", "id": null}'
	);
	const [projectValue, setProjectValue] = React.useState<{
		name: string;
		id: number | null;
	}>(projectInitialValue);
	const [projectList, setProjectList] = React.useState<Project[]>([]);
	const [loading, setLoading] = React.useState<boolean>(true);
	const [error, setError] = React.useState<string | null>(null);
	const [inspectionTemplateList, setInspectionTemplateList] = React.useState<InspectionTemplate[]>([]);

	useEffect(() => {
		const fetchProjects = async () => {
			try {
				setLoading(true);
				const response = await axios.get('/projects/all?limit=0-10');

				if (response.data && response.data.status && response.data.data) {
					setProjectList(response.data.data);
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

	useEffect(() => {
		if (selectedProject?.id) {
			setProjectValue({
				name: selectedProject.project_name,
				id: selectedProject.id,
			});
		}
	}, [selectedProject?.id]);

	useEffect(() => {
		if (projectValue?.id) {
			const fetchInspectionTemplates = async () => {
				try {
					// setLoading(true);
					const response = await axios.get(
						route('project-inspection-template', { projectId: projectValue.id })
					);
					if (response.data && response.data.status && response.data.all_inspection_template) {
						setInspectionTemplateList(response.data.all_inspection_template);
					}
					// setLoading(false);
				} catch (err) {
					console.error('Error fetching inspection templates:', err);
					setError('Failed to load inspection templates. Please try again later.');
					// setLoading(false);
				}
			};

			fetchInspectionTemplates();
		} else {
			setInspectionTemplateList([]);
		}
	}, [projectValue?.id]);

	return (
		<div className='space-y-4'>
			<div className='flex items-center space-x-3'>
				<Popover
					open={openProject}
					onOpenChange={value => {
						if (!selectedProject?.id) {
							setOpenProject(value);
						}
					}}
				>
					<PopoverTrigger asChild>
						<Button
							variant='outline'
							role='combobox'
							aria-expanded={openProject}
							className={cn(
								'w-[500px] justify-between',
								selectedProject?.id && 'pointer-events-none opacity-60'
							)}
						>
							{projectValue.name || 'Select project...'}
							<ChevronsUpDown className='ml-2 h-4 w-4 opacity-50' />
						</Button>
					</PopoverTrigger>

					<PopoverContent className='min-w-[300px] max-w-[600px] p-0'>
						<Command>
							<CommandInput placeholder='Search projects...' className='h-9' />
							<CommandList>
								<CommandEmpty>No project found.</CommandEmpty>
								<CommandGroup>
									{projectList.map(project => (
										<CommandItem
											key={project.id}
											disabled={selectedProject?.id ? project.id !== selectedProject?.id : false}
											value={project.id.toString()}
											onSelect={currentValue => {
												const isSame = currentValue === projectValue.id?.toString();
												const newValue = {
													name: isSame ? '' : project.project_name,
													id: isSame ? null : Number(currentValue),
												};

												setProjectValue(newValue);
												localStorage.setItem(
													`project_management_start_inspection_project_${auth?.user?.id}`,
													JSON.stringify(newValue)
												);
												setOpenProject(false);
											}}
											className='flex w-full items-center justify-between px-4 py-2 text-sm'
										>
											<span className='block max-w-[90%] overflow-hidden truncate text-ellipsis'>
												{project.project_name}
											</span>
											<Check
												className={cn(
													'ml-2 h-4 w-4 text-primary',
													projectValue.id === project.id ? 'opacity-100' : 'opacity-0'
												)}
											/>
										</CommandItem>
									))}
								</CommandGroup>
							</CommandList>
						</Command>
					</PopoverContent>
				</Popover>
			</div>

			{inspectionTemplateList.length > 0 && (
				<div className='grid grid-cols-1 gap-4 md:grid-cols-4'>
					{inspectionTemplateList
						.filter(template => template.enabled)
						.map(template => (
							<Card className='flex flex-col justify-between rounded-2xl border border-gray-200 p-6 shadow-md transition-shadow duration-200 hover:shadow-lg'>
								<CardHeader className='space-y-2'>
									{template?.name && (
										<CardTitle className='text-xl font-semibold'>{template.name}</CardTitle>
									)}
									{template?.description && (
										<CardDescription className='text-sm'>{template.description}</CardDescription>
									)}
									{template?.created_at && (
										<p className='text-xs text-muted-foreground'>
											Created on: {template.created_at}
										</p>
									)}
								</CardHeader>

								<CardContent className='mt-4 space-y-4'>
									{template?.type && (
										<div>
											<Badge className='rounded-full px-3 py-1 text-xs'>{template.type}</Badge>
										</div>
									)}

									{!isReadOnly && (
										<Button
											className='w-full rounded-md px-4 py-2 text-sm font-medium'
											onClick={() => {
												router.get('/project-management/inspections/create/' + template.id, {
													project_id: projectValue.id,
												});
											}}
										>
											Start Inspection
										</Button>
									)}
								</CardContent>
							</Card>
						))}
				</div>
			)}

			{!projectValue?.id && inspectionTemplateList.length === 0 && (
				<div className=''>
					<h2 className={'ml-1 py-4 font-semibold'}>Select project to start inspection ↑</h2>
				</div>
			)}

			{projectValue?.id && inspectionTemplateList.length === 0 && (
				<div className=''>
					<h2 className={'ml-1 py-4 text-center'}>No inspection templates found for this project</h2>
				</div>
			)}
		</div>
	);
}
