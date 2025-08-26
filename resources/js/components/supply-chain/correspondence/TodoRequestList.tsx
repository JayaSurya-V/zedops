import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronsUpDown, CircleX, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui';
import { usePage, router } from '@inertiajs/react';
import axios from 'axios';
import { Project } from '@/interface/projectmanagement.interface';
import { Badge } from '@/components/ui/badge';
import { useProjectStore } from '@/stores';

interface RequestTypeTemplate {
	id: number;
	request_name: string;
	request_id: string;
	number_prefix: string;
	status: string;
	project: string;
	comments: string;
	last_activity: string;
	created_by: string;
	created_at: string;
}

export default function TodoRequestList() {
	const { selectedProject } = useProjectStore();
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				permissions: string[];
			};
		};
	};

	const permissions = auth?.user?.permissions || [];
	if (permissions.includes('request_dashboard.none')) return null;

	const isReadOnly = permissions.includes('request_dashboard.read-only');

	const [projectList, setProjectList] = useState<Project[]>([]);
	const [openProject, setOpenProject] = useState(false);
	const [loading, setLoading] = useState<boolean>(true);
	const [requestTypeList, setRequestTypeList] = useState<RequestTypeTemplate[]>([]);
	const [requestTypeListLimit, setRequestTypeListLimit] = useState<{ start: number; end: number }>({
		start: 0,
		end: 4,
	});

	const [projectValue, setProjectValue] = useState<{ name: string; id: number | null }>(
		JSON.parse(localStorage.getItem('todo_request_project') || '{"name": "", "id": null}')
	);

	useEffect(() => {
		const fetchProjects = async () => {
			try {
				setLoading(true);
				const response = await axios.get('/projects/all?limit=0-10');
				if (response.data?.status && response.data?.data) {
					setProjectList(response.data.data);
				}
				setLoading(false);
			} catch (err) {
				console.error('Error fetching projects:', err);
				setLoading(false);
			}
		};
		fetchProjects();
	}, []);

	const fetchRequestTypes = async () => {
		try {
			const response = await axios.get(
				route('requests.all.project', {
					projectId: projectValue.id,
					limit: `${requestTypeListLimit.start}-${requestTypeListLimit.end}`,
				})
			);
			const requests = response.data?.requests;
			if (requests && requests.length > 0 && requestTypeListLimit.start === 0 && requestTypeListLimit.end === 4) {
				setRequestTypeList(requests);
			}
			if (requests && requests.length > 0 && requestTypeListLimit.end > 4) {
				const existingData = [...requestTypeList, ...requests];
				setRequestTypeList(existingData);
			}
		} catch (err) {
			console.error('Error fetching correspondence:', err);
		}
	};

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
			fetchRequestTypes();
		} else {
			setRequestTypeList([]);
		}
	}, [projectValue?.id, requestTypeListLimit]);

	return (
		<div className='space-y-4'>
			{/* Project Selection */}
			<div className='flex items-center space-x-3'>
				<div>
					<div className='ml-1 pb-2 text-sm font-semibold'>Select Project</div>
					<Popover open={openProject} onOpenChange={setOpenProject}>
						<PopoverTrigger asChild>
							<Button
								variant='outline'
								role='combobox'
								aria-expanded={openProject}
								className='w-[500px] justify-between'
							>
								{projectValue.name || 'Select project...'}
								<ChevronsUpDown className='opacity-50' />
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-[500px] p-0'>
							<Command>
								<CommandInput placeholder='Search project...' className='h-9' />
								<CommandList>
									<CommandEmpty>No project found.</CommandEmpty>
									<CommandGroup>
										{projectList.map(project => (
											<CommandItem
												key={project.id}
												value={project.id.toString()}
												disabled={
													selectedProject?.id ? project.id !== selectedProject?.id : false
												}
												onSelect={currentValue => {
													if (isReadOnly) return;

													const isSame = currentValue === projectValue.id?.toString();
													const selected = {
														name: isSame ? '' : project.project_name,
														id: isSame ? null : Number(currentValue),
													};
													setProjectValue(selected);
													localStorage.setItem(
														'todo_request_project',
														JSON.stringify(selected)
													);
													setOpenProject(false);
												}}
												className={isReadOnly ? 'cursor-not-allowed opacity-50' : ''}
											>
												{project.project_name}
												<Check
													className={cn(
														'ml-auto',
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
			</div>

			{/* Request List */}
			<div>
				{loading ? (
					<div className='flex justify-center py-4'>
						<Loader2 className='h-6 w-6 animate-spin text-gray-500' />
					</div>
				) : requestTypeList.length > 0 ? (
					<ul role='list' className='divide-y divide-gray-200 rounded-md border border-gray-200 bg-gray-100'>
						{requestTypeList.map(request => (
							<li key={request.id} className='flex justify-between gap-x-3 py-3'>
								<div className='flex min-w-0 gap-x-2'>
									<div className='min-w-0 flex-auto px-4'>
										<p className='text-sm font-semibold text-gray-900'>
											{request.request_name} <Badge variant='default'>{request.status}</Badge>
										</p>
										<div className='flex items-center gap-2'>
											<p className='truncate text-xs text-gray-500'>
												{request.number_prefix}-{request.request_id}
											</p>
											.<p className='truncate text-xs text-gray-500'>{request.created_at}</p>
										</div>
									</div>
								</div>

								{!isReadOnly && (
									<div className='hidden shrink-0 px-3 sm:flex sm:flex-col sm:items-end'>
										<Button
											variant='default'
											className='w-full'
											size='sm'
											onClick={() =>
												router.get(route('requests.create', request.id), {
													projectId: projectValue.id,
												})
											}
										>
											Respond
											<ArrowRight className='ml-2 mt-0.5 h-4 w-4' />
										</Button>
									</div>
								)}
							</li>
						))}
						{requestTypeList.length >= 4 && (
							<li className='flex justify-between gap-x-3 py-3'>
								<div className='flex min-w-0 gap-x-2'>
									<div className='min-w-0 flex-auto px-4'>
										<p
											onClick={() => {
												setRequestTypeListLimit({
													start: requestTypeListLimit.end,
													end: requestTypeListLimit.end + 5,
												});
											}}
											className='inline-flex cursor-pointer items-center text-sm font-semibold text-gray-900'
										>
											See more <ChevronDown className='ml-2 h-4 w-4' />
										</p>
									</div>
								</div>
								{requestTypeListLimit.end > 4 && (
									<p
										onClick={() => {
											setRequestTypeListLimit({
												start: 0,
												end: 4,
											});
										}}
										className='mx-4 cursor-pointer text-sm font-semibold text-gray-900'
									>
										<CircleX className='h-4 w-4' />
									</p>
								)}
							</li>
						)}
					</ul>
				) : null}
			</div>

			{/* Instructional Messages */}
			{!loading && requestTypeList.length === 0 && !projectValue?.id && (
				<h2 className='ml-1 py-4 font-semibold'>Select project to view requests ↑</h2>
			)}

			{!loading && requestTypeList.length === 0 && projectValue?.id && (
				<h2 className='ml-1 py-4 text-center text-sm text-gray-500'>No requests found for this project.</h2>
			)}
		</div>
	);
}
