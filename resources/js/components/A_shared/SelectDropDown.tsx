import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';
export default function SelectDropdown({ optionsGroups, selectedOption }: { optionsGroups: any; selectedOption: any }) {
	const [isOpen, setIsOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState('');

	return (
		<Popover open={isOpen} onOpenChange={setIsOpen}>
			<PopoverTrigger asChild>
				<Button
					variant='outline'
					role='combobox'
					aria-expanded={isOpen}
					className='justify-between md:w-[300px]'
				>
					{selectedOption}
					<ChevronsUpDown className='opacity-50' />
				</Button>
			</PopoverTrigger>
			<PopoverContent className='w-[300px] p-0'>
				<Command>
					<CommandInput
						placeholder='Search...'
						className='h-9'
						value={searchQuery}
						onValueChange={value => {
							setSearchQuery(value);
							setIsOpen(true);
						}}
						onKeyDown={event => {
							if (event.key === 'Escape') {
								setIsOpen(false);
							}
						}}
					/>
					<CommandList>
						{optionsGroups.length === 0 && <CommandEmpty>No record found.</CommandEmpty>}
						<CommandGroup>{optionsGroups}</CommandGroup>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}
