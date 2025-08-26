import React from 'react';
import { Button, Input } from '@/components/ui';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { ChevronsUpDown, Check, XCircle } from 'lucide-react';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface POFiltersProps {
	projectValue: string;
	setProjectValue: (val: string) => void;
	openProject: boolean;
	setOpenProject: (open: boolean) => void;
}

const projects = [{ value: 'Project 1', label: 'Project 1' }];

export const POFilters: React.FC<POFiltersProps> = ({ projectValue, setProjectValue, openProject, setOpenProject }) => {
	const handleClearFilters = () => {
		setProjectValue('');
	};

	return (
		<div className='flex flex-wrap items-end space-x-3'>
			<div>
				<label className='filter-label'>Search PO</label>
				<Input placeholder='Search PO...' className='mt-1 w-[300px]' />
			</div>

			<div>
				<label className='filter-label'>Select Project</label>
				<div className='mt-1'>
					<Popover open={openProject} onOpenChange={setOpenProject}>
						<PopoverTrigger asChild>
							<Button
								variant='outline'
								role='combobox'
								aria-expanded={openProject}
								className='w-[300px] justify-between'
							>
								{projectValue
									? projects.find(p => p.value === projectValue)?.label
									: 'Select project...'}
								<ChevronsUpDown className='opacity-50' />
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-[300px] p-0'>
							<Command>
								<CommandInput placeholder='Search project...' className='h-9' />
								<CommandList>
									<CommandEmpty>No project found.</CommandEmpty>
									<CommandGroup>
										{projects.map(project => (
											<CommandItem
												key={project.value}
												value={project.value}
												onSelect={val => {
													setProjectValue(val === projectValue ? '' : val);
													setOpenProject(false);
												}}
											>
												{project.label}
												<Check
													className={cn(
														'ml-auto',
														projectValue === project.value ? 'opacity-100' : 'opacity-0'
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

			<div>
				<label className='filter-label'>Select Status</label>
				<div className='mt-1'>
					<Select defaultValue='all'>
						<SelectTrigger className='w-[200px]'>
							<SelectValue placeholder='Select Status' />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								<SelectItem value='all'>All Status</SelectItem>
								<SelectItem value='open'>Open</SelectItem>
								<SelectItem value='closed'>Closed</SelectItem>
							</SelectGroup>
						</SelectContent>
					</Select>
				</div>
			</div>

			<Button
				variant='ghost'
				size='sm'
				className='text-destructive hover:text-destructive'
				onClick={handleClearFilters}
			>
				<XCircle className='h-4 w-4' />
				Clear Filters
			</Button>
		</div>
	);
};
