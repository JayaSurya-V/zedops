import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid';
import { useState } from 'react';

interface Role {
	id: number;
	name: string;
}

interface TeamComboBoxFieldProps {
	selectedRole: string | null;
	onChange: (role: Role) => void;
}

const roles: Role[] = [
	{ id: 1, name: 'Project Engineer' },
	{ id: 2, name: 'Project Manager' },
	{ id: 3, name: 'Supervisor' },
	{ id: 4, name: 'Safety Manager' },
	{ id: 5, name: 'Foreman' },
	{ id: 6, name: 'Estimator' },
];

export default function TeamComboBoxField({ selectedRole, onChange }: TeamComboBoxFieldProps) {
	const [query, setQuery] = useState('');

	const filteredRoles =
		query === '' ? roles : roles.filter(role => role.name.toLowerCase().includes(query.toLowerCase()));

	return (
		<Combobox
			as='div'
			value={selectedRole}
			onChange={role => {
				setQuery('');
				// @ts-ignore
				onChange(role);
			}}
		>
			<div className='relative w-52'>
				<ComboboxInput
					className='block w-full rounded-md border border-none border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-sm focus:border-none focus:ring-0'
					onChange={event => setQuery(event.target.value)}
					placeholder='Select Project Role'
					onBlur={() => setQuery('')}
					displayValue={(role: Role | null) => role?.name || ''}
				/>
				<ComboboxButton className='absolute inset-y-0 right-0 flex items-center px-2'>
					<ChevronUpDownIcon className='h-5 w-5 text-gray-400' aria-hidden='true' />
				</ComboboxButton>

				{filteredRoles.length > 0 && (
					<ComboboxOptions className='absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-sm shadow-lg ring-1 ring-black/5'>
						{filteredRoles.map(role => (
							<ComboboxOption
								key={role.id}
								value={role}
								className={({ active }) =>
									`relative cursor-pointer py-2 pl-4 pr-4 text-sm text-gray-900 ${active ? 'bg-gray-100' : ''}`
								}
							>
								{({ selected }) => (
									<>
										<span className={`block truncate ${selected ? 'font-semibold' : ''}`}>{role.name}</span>
										{selected && (
											<span className='absolute inset-y-0 left-0 flex items-center pl-2 text-blue-600'>
												<CheckIcon className='h-5 w-5' aria-hidden='true' />
											</span>
										)}
									</>
								)}
							</ComboboxOption>
						))}
					</ComboboxOptions>
				)}
			</div>
		</Combobox>
	);
}
