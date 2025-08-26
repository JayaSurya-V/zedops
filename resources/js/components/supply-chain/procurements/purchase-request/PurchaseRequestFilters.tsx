import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Check, ChevronsUpDown, Trash, XCircle } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';
import { Project } from '@/interface/projectmanagement.interface';

const STATUS_OPTIONS = [
	{ label: 'Draft', value: 'Draft' },
	{ label: 'Pending', value: 'Pending' },
	{ label: 'Approved', value: 'Approved' },
	{ label: 'Rejected', value: 'Rejected' },
	{ label: 'Completed', value: 'Completed' },
]

interface FilterProps {
	searchQuery: string;
	setSearchQuery: (val: string) => void;
	selectedStatus: string;
	setSelectedStatus: (val: string) => void;
	projectValue: { name: string; id: number | null };
	setProjectValue: (val: { name: string; id: number | null }) => void;
	projectList: Project[];
	selectedProjectId?: number | null;
	authUserId?: number;
	clearFilters: () => void;
}

export const PurchaseRequestFilters: React.FC<FilterProps> = ({
																  searchQuery,
																  setSearchQuery,
																  selectedStatus,
																  setSelectedStatus,
																  projectValue,
																  setProjectValue,
																  projectList,
																  selectedProjectId,
																  authUserId,
																  clearFilters,
															  }) => {
	const [openProject, setOpenProject] = useState(false);

	return (
		<div className='rounded-lg border bg-white px-4 py-4'>
			<div className='grid grid-cols-1 gap-3 px-1 md:grid-cols-12'>
				<div className='col-span-4 flex flex-col'>
					<label className='filter-label'>Search Request</label>
					<Input
						placeholder='Search request...'
						value={searchQuery}
						onChange={e => setSearchQuery(e.target.value)}
						className='w-full'
					/>
				</div>

				<div className='col-span-4 flex flex-col'>
					<label className='filter-label'>Select Project</label>
					<Popover
						open={openProject}
						onOpenChange={value => {
							if (!selectedProjectId) setOpenProject(value);
						}}
					>
						<PopoverTrigger asChild>
							<Button
								variant='outline'
								role='combobox'
								aria-expanded={openProject}
								className='flex w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-left text-sm'
							>
								{projectValue.name || 'Select project...'}
								<ChevronsUpDown className='ml-2 h-4 w-4 opacity-50' />
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-[--radix-popover-trigger-width] p-0'>
							<Command>
								<CommandInput placeholder='Search projects...' className='h-9' />
								<CommandList>
									<CommandEmpty>No project found.</CommandEmpty>
									<CommandGroup>
										{projectList.map(project => (
											<CommandItem
												key={project.id}
												disabled={selectedProjectId ? project.id !== selectedProjectId : false}
												value={project.id.toString()}
												onSelect={currentValue => {
													const isSame = currentValue === projectValue.id?.toString();
													const newValue = {
														name: isSame ? '' : project.project_name,
														id: isSame ? null : Number(currentValue),
													};
													setProjectValue(newValue);
													if (authUserId) {
														localStorage.setItem(
															`project_management_start_inspection_project_${authUserId}`,
															JSON.stringify(newValue)
														);
													}
													setOpenProject(false);
												}}
												className='flex w-full items-center justify-between px-4 py-2 text-sm'
											>
												<span className='block max-w-[90%] truncate'>
													{project.project_name}
												</span>
												<Check
													className={cn(
														'ml-2 h-4 w-4',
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

				<div className='col-span-3 flex flex-col'>
					<label className='filter-label'>Select Status</label>
					<Select value={selectedStatus} onValueChange={setSelectedStatus}>
						<SelectTrigger className='w-full'>
							<SelectValue placeholder='Select Status' />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								<SelectItem key='all' value='all'>
									All Status
								</SelectItem>
								{STATUS_OPTIONS.map((option: any) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				</div>

				<div className='col-span-1 mt-6 flex flex-col'>
					<Button
						variant='ghost'
						size='sm'
						className='text-destructive hover:text-destructive'
						onClick={clearFilters}
					>
						<XCircle className='h-4 w-4' />
						Clear
					</Button>
				</div>
			</div>
		</div>
	);
};
