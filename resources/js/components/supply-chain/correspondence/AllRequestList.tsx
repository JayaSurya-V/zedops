import React, { useState, useEffect, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Check, ChevronLeft, ChevronRight, ChevronsUpDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import axios from 'axios';
import { Button } from '@/components/ui';
import { router, usePage } from '@inertiajs/react';
import { useProjectStore } from '@/stores';

export interface Requests {
	id: number;
	request_name: string;
	request_id: string;
	project: string;
	project_id: number;
	last_activity?: string;
	assignees?: string;
	created_by?: string;
	issued_on?: string;
	due_date?: string;
	status?: string;
	created_at: string;
	updated_at: string;
}

const TABLE_HEADERS: { key: keyof Requests | 'actions'; label: string }[] = [
	{ key: 'id', label: 'S/No' },
	{ key: 'request_name', label: 'Request Name' },
	{ key: 'request_id', label: 'Request Number' },
	{ key: 'project', label: 'Project' },
	{ key: 'last_activity', label: 'Last Activity' },
	{ key: 'created_by', label: 'Created By' },
	{ key: 'issued_on', label: 'Issued On' },
	{ key: 'status', label: 'Status' },
];
export default function AllRequestList() {
	const { auth } = usePage().props as any;
	const { selectedProject } = useProjectStore();
	const [openProject, setOpenProject] = useState(false);
	const [projectValue, setProjectValue] = useState('');
	const [projects, setProjects] = useState<{ label: string; value: string }[]>([]);

	const [requests, setRequests] = useState<Requests[]>([]);
	const [searchQuery, setSearchQuery] = useState('');
	const [loading, setLoading] = useState(true);
	const [selectedStatus, setSelectedStatus] = useState('all');

	const hasNoneAccess = auth.user.permissions.includes('request_dashboard.none');
	const hasOwnDataAccess = auth.user.permissions.includes('request_dashboard.own-data');
	const hasReadOnlyAccess = auth.user.permissions.includes('request_dashboard.read-only');

	const itemsPerPage = 10;

	const { url } = usePage();

	const queryParams = new URLSearchParams(url.split('?')[1] || '');
	const page = parseInt(queryParams.get('page') || '1', 10);
	const from = (page - 1) * itemsPerPage;
	const to = from + itemsPerPage;

	const nextPage = page + 1;
	const prevPage = page > 1 ? page - 1 : 1;

	useEffect(() => {
		if (hasNoneAccess) return;
		const fetchAllRequest = async () => {
			try {
				const res = await axios.get(route('requests.all', { limit: `${from}-${to}` }));
				if (res?.data?.requests) {
					setRequests(res.data.requests);
				}
			} catch (error) {
				console.error('Failed to fetch requests:', error);
			} finally {
				setLoading(false);
			}
		};
		fetchAllRequest();
	}, [hasNoneAccess]);
	useEffect(() => {
		if (selectedProject?.id) {
			setProjectValue(selectedProject.id.toString());
		}
	}, [selectedProject?.id]);

	useEffect(() => {
		const fetchProjects = async () => {
			try {
				const response = await axios.get('/projects/all?limit=0-10');
				if (response.data?.status && response.data?.data) {
					const formatted = response.data.data.map((project: any) => ({
						label: project.project_name,
						value: project.id.toString(),
					}));
					setProjects(formatted);
				}
			} catch (err) {
				console.error('Error fetching projects:', err);
			}
		};
		fetchProjects();
	}, []);

	const filteredRequests = useMemo(() => {
		if (hasNoneAccess) return [];

		const searchQueryArray = searchQuery
			.toLowerCase()
			.split(' ')
			.filter(query => query !== '');

		return requests.filter(request => {
			const matchesStatus = selectedStatus === 'all' || request.status === selectedStatus;
			const matchesProject = !projectValue || request.project_id?.toString() === projectValue.toString();
			return (
				searchQueryArray.every(query =>
					[
						request.request_name?.toLowerCase(),
						request.project?.toLowerCase(),
						request.created_by?.toLowerCase(),
						request.request_id?.toLowerCase(),
						request.status?.toLowerCase(),
						request.created_at?.toLowerCase(),
						request.last_activity?.toLowerCase(),
					].some(column => column?.includes(query))
				) &&
				matchesStatus &&
				matchesProject
			);
		});
	}, [searchQuery, selectedStatus, projectValue, requests, auth.user.id]);

	if (hasNoneAccess) {
		return (
			<div className='py-10 text-center text-muted-foreground'>You do not have permission to view requests.</div>
		);
	}

	const uniqueProjects = (requests: Requests[]) =>
		requests?.reduce((unique, request) => {
			const isNotUnique = unique?.some(u => u.project_id === request.project_id);
			return isNotUnique ? unique : [...unique, request];
		}, [] as Requests[]);

	return (
		<div className='space-y-4'>
			<div className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-3'>
				{/* Search Filter */}
				<div className='flex flex-col'>
					<div className='ml-1 pb-2 text-sm font-semibold'>Search Request</div>
					<Input
						placeholder='Search request...'
						value={searchQuery}
						onChange={e => setSearchQuery(e.target.value)}
						className='w-full'
					/>
				</div>

				{/* Project Filter */}
				<div className='flex flex-col'>
					<div className='ml-1 pb-2 text-sm font-semibold'>Select Project</div>
					<Popover open={openProject} onOpenChange={setOpenProject}>
						<PopoverTrigger asChild>
							<Button
								variant='outline'
								role='combobox'
								aria-expanded={openProject}
								className='w-full justify-between'
							>
								{projectValue
									? requests.find(p => p.project_id.toString() === projectValue)?.project
									: 'Select project...'}
								<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-full p-0'>
							<Command>
								<CommandInput placeholder='Search project...' className='h-9' />
								<CommandList>
									<CommandEmpty>No project found.</CommandEmpty>
									<CommandGroup>
										{uniqueProjects(requests).map(request => (
											<CommandItem
												key={request.id}
												value={request.project_id.toString()}
												disabled={
													selectedProject?.id
														? request.project_id !== selectedProject?.id
														: false
												}
												onSelect={
													auth.user.permissions.includes('request_dashboard.read-only')
														? undefined
														: currentValue => {
																const isSame = currentValue === projectValue;
																setProjectValue(isSame ? '' : currentValue);
																setOpenProject(false);
															}
												}
												className={cn(
													auth.user.permissions.includes('request_dashboard.read-only') &&
														'pointer-events-none opacity-60'
												)}
											>
												{request?.project}
												<Check
													className={cn(
														'ml-auto',
														projectValue === request.project_id.toString()
															? 'opacity-100'
															: 'opacity-0'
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

				{/* Status Filter */}
				<div className='flex flex-col'>
					<div className='ml-1 pb-2 text-sm font-semibold'>Select Status</div>
					<Select
						value={selectedStatus}
						onValueChange={
							auth.user.permissions.includes('request_dashboard.read-only') ? () => {} : setSelectedStatus
						}
					>
						<SelectTrigger className='w-full'>
							<SelectValue placeholder='Select Status' />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								{[
									{ label: 'All Status', value: 'all' },
									{ label: 'Open', value: 'open' },
									{ label: 'Closed', value: 'closed' },
									{ label: 'Draft', value: 'draft' },
								].map(option => (
									<SelectItem
										key={option.value}
										value={option.value}
										disabled={auth.user.permissions.includes('request_dashboard.read-only')}
									>
										{option.label}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				</div>

				{/* Select Request Type */}
				{/* <div className='flex flex-col'>
					<div className='ml-1 pb-2 text-sm font-semibold'>Select Request Type</div>
					<Select>
						<SelectTrigger className='w-full md:w-[300px]'>
							<SelectValue placeholder='Select Request Type' />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								<SelectItem value='all'>All Request Type</SelectItem>
								<SelectItem value='material'>MaterialMaster Request</SelectItem>
								<SelectItem value='delay'>Delay in Notice</SelectItem>
							</SelectGroup>
						</SelectContent>
					</Select>
				</div> */}
			</div>

			{/* Table Display */}
			<div className='rounded-md border'>
				{loading ? (
					<div className='flex justify-center py-6'>
						<Loader2 className='h-6 w-6 animate-spin text-gray-500' />
					</div>
				) : (
					<Table>
						<TableHeader className='bg-gray-100'>
							<TableRow className='text-xs/6 font-bold uppercase'>
								{TABLE_HEADERS.map((header, index) => (
									<TableHead key={index} className='pl-8 font-semibold text-gray-700'>
										{header.label}
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredRequests.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={TABLE_HEADERS.length}
										className='py-6 text-center text-gray-500'
									>
										No requests found for the selected filters.
									</TableCell>
								</TableRow>
							) : (
								filteredRequests.map((request, index) => (
									<TableRow key={index}>
										<TableCell className='pl-8'>{index + 1}</TableCell>
										<TableCell
											className={cn(
												'pl-8',
												!hasReadOnlyAccess && 'cursor-pointer text-primary underline'
											)}
											onClick={() => {
												if (hasReadOnlyAccess) return;
												if (request.status === 'draft') {
													router.get(route('correspondence.draft', request.id));
												} else {
													router.get(route('correspondence.view', request.id));
												}
											}}
										>
											{request.request_name}
										</TableCell>
										<TableCell className='pl-8'>{request.request_id}</TableCell>
										<TableCell className='pl-8'>{request.project}</TableCell>
										<TableCell className='pl-8'>{request.last_activity}</TableCell>
										<TableCell className='pl-8'>{request.created_by}</TableCell>
										<TableCell className='pl-8'>{request.created_at}</TableCell>
										<TableCell className='pl-8'>
											{request.status === 'open' ? (
												<Badge variant='default'>Open</Badge>
											) : request.status === 'closed' ? (
												<Badge variant='destructive'>Closed</Badge>
											) : (
												<Badge variant='secondary'>Draft</Badge>
											)}
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				)}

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
							disabled={page <= 1}
							onClick={() => router.visit(`?page=${prevPage}`)}
						>
							<ChevronLeft className='h-4 w-4' />
						</Button>

						<Button
							variant='outline'
							size='icon'
							disabled={filteredRequests.length < itemsPerPage}
							onClick={() => router.visit(`?page=${nextPage}`)}
						>
							<ChevronRight className='h-4 w-4' />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
