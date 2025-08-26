import React from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command';
import { ChevronsUpDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export function FilterCombobox({
	label,
	options,
	value,
	onChange,
	placeholder = 'Select...',
}: {
	label: string;
	options: { label: string; value: string | number }[];
	value: string | number;
	onChange: (v: string) => void;
	placeholder?: string;
}) {
	const [open, setOpen] = React.useState(false);

	return (
		<div className={'my-1'}>
			<label className='filter-label'>{label}</label>
			<div className='mt-1'>
				<Popover open={open} onOpenChange={setOpen}>
					<PopoverTrigger asChild>
						<Button
							variant='outline'
							role='combobox'
							aria-expanded={open}
							className='min-w-full justify-between'
						>
							{value !== '' && value !== undefined
								? options.find(opt => String(opt.value) === String(value))?.label
								: placeholder}
							<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
						</Button>
					</PopoverTrigger>
					<PopoverContent className='min-w-full p-0'>
						<Command>
							<CommandInput placeholder={placeholder} className='h-9' />
							<CommandList>
								<CommandEmpty>No option found.</CommandEmpty>
								<CommandGroup>
									{label === 'Item Type' &&
										<CommandItem
											key=''
											value='all'
											onSelect={() => {
												onChange('');
												setOpen(false);
											}}
										>
											All
											<Check
												className={cn('ml-auto', value === '' ? 'opacity-100' : 'opacity-0')}
											/>
										</CommandItem>
									}
									{options.map(opt => (
										<CommandItem
											key={opt.value}
											value={`${opt.label} ${opt.value}`.toLowerCase()}
											onSelect={() => {
												onChange(String(opt.value));
												setOpen(false);
											}}
										>
											{opt.label}
											<Check
												className={cn(
													'ml-auto',
													String(value) === String(opt.value) ? 'opacity-100' : 'opacity-0'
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
	);
}
