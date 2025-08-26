import React, { useMemo, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { AppPagination } from '@/components/A_shared/AppPagination';
import { WorkflowTable } from '@/components/supply-chain/workflow/WorkflowTable';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';

export const STATIC_PROJECTS = [
	{ label: 'Skyline Towers', value: '1' },
	{ label: 'Greenwood Residency', value: '2' },
	{ label: 'Orchid Villas', value: '3' },
];

const STATIC_WF_LIST = [
	{
		id: 1,
		workflow_id: 'WF-001',
		workflow_name: 'Material Request Approval Flow',
		workflow_description: 'Workflow to manage material request approvals',
		tool: 'Material Request',
		workflow_manager: 'John Doe',
		steps: '3',
		status: 'Configured'
	},
	{
		id: 2,
		workflow_id: 'WF-002',
		workflow_name: 'Transfer Request Approval Flow',
		workflow_description: 'Workflow to manage TR approval process',
		tool: 'Transfer Request',
		workflow_manager: 'John Doe',
		steps: '3',
		status: 'Not Configured'
	},
	{
		id: 3,
		workflow_id: 'WF-003',
		workflow_name: 'Purchase Request Approval Flow',
		workflow_description: 'Workflow to manage PR approval process',
		tool: 'Purchase Request',
		workflow_manager: 'John Doe',
		steps: '3',
		status: 'Not Configured'
	},
	{
		id: 4,
		workflow_id: 'WF-004',
		workflow_name: 'Purchase Order Approval Flow',
		workflow_description: 'Workflow to manage PO approval process',
		tool: 'Purchase Order',
		workflow_manager: 'John Doe',
		steps: '3',
		status: 'Not Configured'
	},
];

const PAGE_SIZE = 3;

export function WorkflowList() {
	const [page, setPage] = useState(1);
	const [projectValue, setProjectValue] = useState('');
	const [openProject, setOpenProject] = useState(false);

	const totalPages = Math.ceil(STATIC_WF_LIST.length / PAGE_SIZE) || 1;
	const paginatedData = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return STATIC_WF_LIST.slice(start, start + PAGE_SIZE);
	}, [STATIC_WF_LIST, page]);

	return (
		<div className={'rounded-lg border bg-gray-100 p-3'}>
			<div className='mb-4 flex items-start justify-between'>
				<div className='ml-3'>
					<div className='text-base font-bold'>Workflow List</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						Here you can manage your workflow efficiently.
					</div>
				</div>
			</div>

			<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden'>
				<div className='rounded-lg border bg-white px-4 py-4'>
					<div className='grid grid-cols-1 gap-3 px-1 md:grid-cols-12'>
						<div className='col-span-4 flex flex-col'>
							<label className='filter-label'>Select Project</label>
							<Popover open={openProject} onOpenChange={setOpenProject}>
								<PopoverTrigger asChild>
									<button
										type='button'
										className='flex w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-left text-sm'
									>
										{projectValue
											? STATIC_PROJECTS.find(p => p.value === projectValue)?.label
											: 'Select project...'}
										<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
									</button>
								</PopoverTrigger>
								<PopoverContent className='w-full p-0'>
									<Command className='w-full'>
										<CommandInput placeholder='Search project...' className='h-9' />
										<CommandList>
											<CommandEmpty>No project found.</CommandEmpty>
											<CommandGroup>
												{STATIC_PROJECTS.map(project => (
													<CommandItem
														key={project.value}
														value={project.value}
														onSelect={currentValue => {
															setProjectValue(
																currentValue === projectValue ? '' : currentValue
															);
															setOpenProject(false);
														}}
													>
														{project.label}
														<Check
															className={cn(
																'ml-auto',
																projectValue === project.value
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
					</div>
				</div>

				<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
					<WorkflowTable paginatedData={paginatedData} />
				</div>

				<div className='mt-3 overflow-hidden rounded-lg border bg-white p-3'>
					<AppPagination
						page={page}
						totalPages={totalPages}
						onPageChange={setPage}
						showRange={`Showing ${
							paginatedData.length ? (page - 1) * PAGE_SIZE + 1 : 0
						}-${(page - 1) * PAGE_SIZE + paginatedData.length} of ${STATIC_WF_LIST.length}`}
					/>
				</div>
			</div>
		</div>
	);
}
