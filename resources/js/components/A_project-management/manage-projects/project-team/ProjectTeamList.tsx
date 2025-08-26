import React from 'react';

const directory = {
	'Project Manager': [
		{
			id: 1,
			name: 'Leslie Abbott',
			phone: '9876543210',
			email: 'leslie.abbott@example.com',
			company: 'Zedops',
			type: 'Employee',
			projectRole: 'Project Manager',
		},
	],
	Supervisor: [
		{
			id: 5,
			name: 'Angela Beaver',
			phone: '9876543210',
			email: 'angela.beaver@example.com',
			company: 'Zedops',
			type: 'Employee',
			projectRole: 'Supervisor',
		},
		{
			id: 6,
			name: 'Yvette Blanchard',
			phone: '9876543210',
			company: 'Ramco Cement',
			email: 'yvette.blanchard@example.com',
			type: 'Vendor',
			projectRole: 'Supervisor',
		},
		{
			id: 7,
			name: 'Lawrence Brooks',
			phone: '9876543210',
			company: 'Ramco Cement',
			email: 'lawrence.brooks@example.com',
			type: 'Vendor',
			projectRole: 'Supervisor',
		},
	],
	'Sub. Contractor': [
		{
			id: 1,
			name: 'Leslie Abbott',
			phone: '9876543210',
			email: 'leslie.abbott@example.com',
			company: 'Asian Paints',
			type: 'Contractor',
			projectRole: 'Project Manager',
		},
	],
};

export default function ProjectTeamList() {
	return (
		<div className='mt-4 bg-white shadow sm:rounded-lg sm:px-6 lg:px-8'>
			<div className='flow-root'>
				<div className='-mx-4 -my-2 sm:-mx-6 lg:-mx-8'>
					<div className='inline-block min-w-full py-2 align-middle'>
						<div className='max-w-full overflow-auto'>
							<table className='min-w-full table-auto divide-y divide-gray-300'>
								<thead>
									<tr className='border-x border-t border-gray-300 bg-gray-200'>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Name</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Phone</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Email</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Company</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Type</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>Action</th>
									</tr>
								</thead>
								<tbody className='divide-y divide-gray-200 bg-white'>
									{Object.keys(directory).map(role => (
										<>
											<tr className='bg-gray-100'>
												{/*@ts-ignore*/}
												<td colSpan='6' className='px-4 py-3 text-left text-sm font-semibold text-gray-900'>
													{role}
												</td>
											</tr>
											{/*@ts-ignore*/}
											{directory[role].map(person => (
												<tr key={person.email} className=''>
													<td className='px-3 py-2.5 text-sm text-gray-900'>{person.name}</td>
													<td className='px-3 py-2.5 text-sm text-gray-500'>{person.phone}</td>
													<td className='px-3 py-2.5 text-sm text-gray-500'>{person.email}</td>
													<td className='px-3 py-2.5 text-sm text-gray-500'>{person.company}</td>
													<td className='px-3 py-2.5 text-sm text-gray-900'>{person.type}</td>
													<td className='px-3 py-2.5 text-sm'>
														<button className='text-red-600 hover:text-red-800'>Delete</button>
													</td>
												</tr>
											))}
										</>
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
