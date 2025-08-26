import React, { useState } from 'react';
import { EMPLOYEES } from '@/constants/employees.constants';
import { CONTRACTORS } from '@/constants/contractors.constants';
import { VENDORS } from '@/constants/vendors.constants';
import TeamComboBoxField from '@/components/A_project-management/manage-projects/project-team/TeamComboBoxField';

interface Person {
	id: number;
	name: string;
	email: string;
	phone: string;
	company?: string;
	projectRole?: string;
}

interface Contractor {
	id: number;
	name: string;
	employees: Person[];
}

interface Vendor {
	id: number;
	name: string;
	employees: Person[];
}

const directory: Record<string, Person[]> = {
	Employees: EMPLOYEES.map(emp => ({ ...emp, company: 'Employee', projectRole: '' })),
	Contractors: CONTRACTORS.flatMap((contractor: Contractor) =>
		contractor.employees.map(emp => ({ ...emp, company: contractor.name, projectRole: '' }))
	),
	Vendors: VENDORS.flatMap((vendor: Vendor) =>
		vendor.employees.map(emp => ({ ...emp, company: vendor.name, projectRole: '' }))
	),
};

export default function AddProjectTeam() {
	const [selectedMembers, setSelectedMembers] = useState<Record<string, Person>>({});

	const toggleSelection = (person: Person) => {
		setSelectedMembers(prevState => {
			const newState = { ...prevState };
			if (newState[person.email]) {
				delete newState[person.email];
			} else {
				newState[person.email] = { ...person, projectRole: '' };
			}
			return newState;
		});
	};

	const handleRoleChange = (email: string, role: string) => {
		setSelectedMembers(prevState => ({
			...prevState,
			[email]: { ...prevState[email], projectRole: role },
		}));
	};

	const toggleSelectAll = (checked: boolean) => {
		if (checked) {
			const newSelections: Record<string, Person> = {};
			Object.values(directory)
				.flat()
				.forEach(person => {
					newSelections[person.email] = { ...person, projectRole: '' };
				});
			setSelectedMembers(newSelections);
		} else {
			setSelectedMembers({});
		}
	};

	return (
		<div className='mt-4 bg-white shadow sm:rounded-lg sm:px-6 lg:px-8'>
			<div className='flow-root'>
				<div className='-mx-4 -my-2 sm:-mx-6 lg:-mx-8'>
					<div className='inline-block min-w-full py-2 align-middle'>
						<div className='max-w-full overflow-auto'>
							<table className='min-w-full table-auto divide-y divide-gray-300'>
								<thead>
									<tr className='border-x border-t border-gray-300 bg-gray-200'>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'></th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Name</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Phone</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Email</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Company</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Project Role</th>
									</tr>
								</thead>
								<tbody className='divide-y divide-gray-200 bg-white'>
									{Object.keys(directory).map(role => (
										<React.Fragment key={role}>
											<tr className='bg-gray-100'>
												<td
													colSpan={6}
													className='border-x border-gray-200 px-4 py-3 text-left text-sm font-semibold text-gray-900'
												>
													{role}
												</td>
											</tr>
											{directory[role].map(person => (
												<tr key={person.email} className=''>
													<td className='py-2.5 pl-6 text-sm text-gray-900'>
														<input
															className={
																'rounded border border-gray-300 text-emerald-800 focus:border-gray-300 focus:ring-0'
															}
															type='checkbox'
															checked={!!selectedMembers[person.email]}
															onChange={() => toggleSelection(person)}
														/>
													</td>
													<td className='px-3 py-2.5 text-sm text-gray-900'>{person.name}</td>
													<td className='px-3 py-2.5 text-sm text-gray-500'>{person.phone}</td>
													<td className='px-3 py-2.5 text-sm text-gray-500'>{person.email}</td>
													<td className='px-3 py-2.5 text-sm text-gray-500'>{person.company}</td>
													<td className='px-3 py-2.5 text-sm text-gray-500'>
														<TeamComboBoxField
															/*@ts-ignore*/
															selectedRole={selectedMembers[person.email]?.projectRole || null}
															onChange={role => handleRoleChange(person.email, role.name)}
														/>
													</td>
												</tr>
											))}
										</React.Fragment>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
