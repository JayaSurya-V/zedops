import React, { useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

type Option = {
	value: string;
	label: string;
};

export default function MultiSelectField({
	onChange,
	options,
	value,
}: {
	onChange?: (value: string[], labels: string[]) => void;
	options?: Option[];
	value?: string[];
}) {
	const [open, setOpen] = React.useState(false);
	const [selectedOptions, setSelectedOptions] = useState<string[]>(value || []);
	const [selectedOptionsLabel, setSelectedOptionsLabel] = useState<string[]>([]);
	const toggleOption = (categoryValue: string) => {
		const updatedOptions = selectedOptions.includes(categoryValue)
			? selectedOptions.filter((v: string) => v !== categoryValue)
			: [...new Set([...selectedOptions, categoryValue])];
		setSelectedOptions(updatedOptions);

		// add label
		const updatedOptionsLabel = options
			?.filter((option: Option) => updatedOptions.includes(option.value))
			?.map((option: Option) => option.label);
		setSelectedOptionsLabel(updatedOptionsLabel || []);

		//send props
		onChange && onChange(updatedOptions, updatedOptionsLabel || []);
	};

	const findUser = (category: string) => {
		return options?.find((option: Option) => option.value === category)?.label;
	};
	const toggleRemoveOption = (categoryValue: string) => {
		const updatedOptions = selectedOptions.filter((v: string) => v !== categoryValue);
		setSelectedOptions(updatedOptions);

		// remove label
		const updatedOptionsLabel = selectedOptionsLabel.filter((v: string) => v !== findUser(categoryValue));
		setSelectedOptionsLabel(updatedOptionsLabel);

		onChange && onChange(updatedOptions, updatedOptionsLabel);
	};
	return (
		<>
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild>
					<Button variant='outline' role='combobox' aria-expanded={open} className='w-full justify-between text-center'>
						Select
						<div className='flex gap-1 text-xs capitalize'>
							{selectedOptions?.slice(0, 1).map((category, index) => (
								<div
									key={index}
									className='flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-white'
								>
									<span>{findUser(category)}</span>
									<div
										onClick={() => toggleRemoveOption(category)}
										className='cursor-pointer text-white focus:outline-none'
										aria-label={`Remove ${category}`}
									>
										✕
									</div>
								</div>
							))}
							{selectedOptions.length > 1 && (
								<div className='flex items-center gap-3 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white'>
									<span>+{selectedOptions.length - 1} more</span>
								</div>
							)}
						</div>
						<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
					</Button>
				</PopoverTrigger>
				<PopoverContent className='max-h-64 w-full p-0'>
					<Command>
						<CommandInput placeholder='Search category...' />
						<CommandList>
							<CommandEmpty>No category found.</CommandEmpty>
							<CommandGroup>
								{options?.map((framework: Option) => (
									<CommandItem
										key={framework.value}
										value={framework.value}
										onSelect={() => toggleOption(framework.value)}
									>
										<Check
											className={cn(
												'mr-2 h-4 w-4',
												selectedOptions.includes(framework.value) ? 'opacity-100' : 'opacity-0'
											)}
										/>
										{framework.label}
									</CommandItem>
								))}
							</CommandGroup>
						</CommandList>
					</Command>
				</PopoverContent>
			</Popover>
		</>
	);
}
