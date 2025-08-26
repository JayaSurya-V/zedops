import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions, Label } from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid';
import { useState } from 'react';

const people = [
	{ id: 1, name: 'Project Engineer' },
	{ id: 2, name: 'Project Manager' },
	{ id: 3, name: 'Supervisor' },
	{ id: 4, name: 'Safety Manager' },
	{ id: 5, name: 'Foreman' },
	{ id: 6, name: 'Estimator' },
];

export default function AppComboBoxField({ showLabel: showLabel } = { showLabel: true }) {
	const [query, setQuery] = useState('');
	const [selectedPerson, setSelectedPerson] = useState(null);

	const filteredPeople =
		query === ''
			? people
			: people.filter(person => {
					return person.name.toLowerCase().includes(query.toLowerCase());
				});

	return (
		<Combobox
			as='div'
			value={selectedPerson}
			onChange={person => {
				setQuery('');
				setSelectedPerson(person);
			}}
		>
			{showLabel && <Label className='block text-sm/6 font-medium text-gray-900'>Assigned to</Label>}
			<div className='relative mt-2'>
				<ComboboxInput
					className='block w-full rounded-md bg-white py-1.5 pl-3 pr-12 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6'
					onChange={event => setQuery(event.target.value)}
					onBlur={() => setQuery('')}
					displayValue={(person: { id: number; name: string } | null) => person?.name || ''}
				/>
				<ComboboxButton className='focus:outline-hidden absolute inset-y-0 right-0 flex items-center rounded-r-md px-2'>
					<ChevronUpDownIcon className='size-5 text-gray-400' aria-hidden='true' />
				</ComboboxButton>

				{filteredPeople.length > 0 && (
					<ComboboxOptions className='focus:outline-hidden absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black/5 sm:text-sm'>
						{filteredPeople.map(person => (
							<ComboboxOption
								key={person.id}
								value={person}
								className='data-focus:bg-indigo-600 data-focus:text-white data-focus:outline-hidden group relative cursor-default select-none py-2 pl-8 pr-4 text-gray-900'
							>
								<span className='group-data-selected:font-semibold block truncate'>{person.name}</span>

								<span className='group-data-focus:text-white group-data-selected:flex absolute inset-y-0 left-0 hidden items-center pl-1.5 text-indigo-600'>
									<CheckIcon className='size-5' aria-hidden='true' />
								</span>
							</ComboboxOption>
						))}
					</ComboboxOptions>
				)}
			</div>
		</Combobox>
	);
}
