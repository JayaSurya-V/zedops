import React, { useRef, ChangeEvent, useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Toast } from '@/utils/toast';
import { router } from '@inertiajs/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { GroupedUsers, Role, Person, User } from '@/interface/projectmanagement.interface';

export default function AddUpdateProjectTeam({
	users = {},
	roles = [],
	addTeamSelected,
	existingUser,
	projectId,
	setTeamChanges,
	teamChanges,
	roleChanges,
	setRoleChanges,
}: {
	users: GroupedUsers;
	roles: Role[];
	addTeamSelected: boolean;
	existingUser: User[];
	projectId: number | null;
	setTeamChanges: React.Dispatch<React.SetStateAction<{ added: number[]; removed: number[] }>>;
	teamChanges: { added: number[]; removed: number[] };
	roleChanges: { roleId: number; userId: number }[];
	setRoleChanges: (changes: { roleId: number; userId: number }[]) => void;
}) {
	// State
	const [assignedUsers, setAssignedUsers] = useState<User[]>(existingUser);
	const [searchQuery, setSearchQuery] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [selectedUserIds, setSelectedUserIds] = useState<Set<number>>(
		() => new Set(existingUser.map(user => user.id))
	);
	const [expandedCompanies, setExpandedCompanies] = useState<Set<string>>(new Set(Object.keys(users)));

	// Refs
	const companyCheckboxRefs = useRef<Record<string, HTMLInputElement | null>>({});
	const selectAllCheckboxRef = useRef<HTMLInputElement | null>(null);

	// Memoized filtered users based on search query
	const availableUsers = useMemo(
		() =>
			Object.entries(users).reduce((acc: Record<string, User[]>, [company, companyUsers]) => {
				acc[company] = companyUsers.filter(user => user.name.toLowerCase().includes(searchQuery.toLowerCase()));
				return acc;
			}, {}),
		[users, searchQuery]
	);

	// Company expansion
	const toggleCompanyExpansion = (companyName: string) => {
		setExpandedCompanies(prev => {
			const newSet = new Set(prev);
			if (newSet.has(companyName)) {
				newSet.delete(companyName);
			} else {
				newSet.add(companyName);
			}
			return newSet;
		});
	};

	// User selection helpers
	const areAllCompanyUsersSelected = (users: User[]) =>
		users.length > 0 && users.every(user => selectedUserIds.has(user.id));

	const areSomeCompanyUsersSelected = (users: User[]) =>
		users.some(user => selectedUserIds.has(user.id)) && !areAllCompanyUsersSelected(users);

	// Core function to add/remove a user to/from the project
	const handleUserToggle = async (userId: number) => {
		setIsLoading(true);
		const isCurrentlyAssigned = assignedUsers.some(user => user.id === userId);

		try {
			if (isCurrentlyAssigned) {
				setTeamChanges(prev => ({
					added: prev.added.filter(id => id !== userId),
					removed: [...new Set([...prev.removed, userId])],
				}));
				setAssignedUsers(prev => prev.filter(user => user.id !== userId));
				setSelectedUserIds(prev => {
					const updated = new Set(prev);
					updated.delete(userId);
					return updated;
				});
			} else {
				const userToAdd = Object.values(users)
					.flat()
					.find(user => user.id === userId);
				if (userToAdd) {
					setTeamChanges(prev => ({
						added: [...new Set([...prev.added, userId])],
						removed: prev.removed.filter(id => id !== userId),
					}));
					setAssignedUsers(prev => [...prev, userToAdd]);
					setSelectedUserIds(prev => {
						const updated = new Set(prev);
						updated.add(userId);
						return updated;
					});
				}
			}
		} catch (error: any) {
			Toast.error(error?.message || 'Operation failed');
			console.error(error);
		} finally {
			setIsLoading(false);
		}
	};

	// Toggle multiple users
	const toggleMultipleUsers = async (userList: User[], shouldBeSelected: boolean) => {
		setIsLoading(true);

		try {
			// Filter users to only those that need to change state
			const usersToToggle = userList.filter(user => selectedUserIds.has(user.id) !== shouldBeSelected);

			if (usersToToggle.length === 0) {
				return;
			}

			// Process in batches to avoid overwhelming the server
			const batchSize = 5;
			for (let i = 0; i < usersToToggle.length; i += batchSize) {
				const batch = usersToToggle.slice(i, i + batchSize);
				await Promise.all(batch.map(user => handleUserToggle(user.id)));
			}
		} finally {
			setIsLoading(false);
		}
	};

	// Toggle all users
	const toggleSelectAll = (checked: boolean) => {
		const allUsers = Object.values(users).flat();
		toggleMultipleUsers(allUsers, checked);
	};

	// Toggle company
	const toggleSelectCompany = (companyName: string, checked: boolean) => {
		const companyUsers = users[companyName] || [];
		toggleMultipleUsers(companyUsers, checked);
	};

	// Update user role
	const handleUpdate = (roleId: any, userId: any) => {
		const newRoleChanges = [...roleChanges];
		const existingIndex = newRoleChanges.findIndex(change => change.userId === userId);

		if (existingIndex !== -1) {
			newRoleChanges[existingIndex].roleId = roleId;
		} else {
			newRoleChanges.push({ roleId, userId });
		}

		setRoleChanges(newRoleChanges);
	};

	return (
		<div className='mt-4 bg-white shadow sm:rounded-lg sm:px-6 lg:px-8'>
			<div className='flow-root'>
				<div className='-mx-4 -my-2 sm:-mx-6 lg:-mx-8'>
					<div className='inline-block min-w-full py-2 align-middle'>
						<div className='max-w-full overflow-auto'>
							<div className='px-4 py-4'>
								<Input
									type='search'
									placeholder='Search'
									value={searchQuery}
									onChange={e => setSearchQuery(e.target.value)}
									className='mb-4 max-w-md'
								/>
							</div>
							<table className='min-w-full table-auto divide-y divide-gray-300'>
								<thead>
									<tr className='border-x border-t border-gray-300 bg-gray-200'>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>
											<input
												ref={selectAllCheckboxRef}
												className='rounded border border-gray-300 text-emerald-800 focus:border-gray-300 focus:ring-0'
												type='checkbox'
												onChange={(e: ChangeEvent<HTMLInputElement>) =>
													toggleSelectAll(e.target.checked)
												}
												checked={
													Object.values(users).flat().length > 0 &&
													selectedUserIds.size === Object.values(users).flat().length
												}
												disabled={isLoading}
											/>
										</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>
											Name
										</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>
											Phone
										</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>
											Email
										</th>
										<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>
											Company
										</th>
										{addTeamSelected && (
											<th className='px-3 py-2.5 text-left text-sm font-semibold text-gray-900'>
												Project Role
											</th>
										)}
									</tr>
								</thead>
								<tbody className='divide-y divide-gray-200 bg-white'>
									{Object.entries(availableUsers).map(([companyName, companyUsers]) => (
										<React.Fragment key={companyName}>
											{/* Company row */}
											<tr className='bg-gray-100'>
												<td className='border-x border-gray-200 px-4 py-3 text-left text-sm font-semibold text-gray-900'>
													<input
														ref={el => {
															companyCheckboxRefs.current[companyName] = el;
															if (el) {
																el.indeterminate =
																	areSomeCompanyUsersSelected(companyUsers);
															}
														}}
														className='rounded border border-gray-300 text-emerald-800 focus:border-gray-300 focus:ring-0'
														type='checkbox'
														onChange={(e: ChangeEvent<HTMLInputElement>) =>
															toggleSelectCompany(companyName, e.target.checked)
														}
														checked={areAllCompanyUsersSelected(companyUsers)}
														disabled={isLoading}
													/>
												</td>
												<td
													colSpan={5}
													className='cursor-pointer border-r border-gray-200 px-4 py-3 text-left text-sm font-semibold text-gray-900'
													onClick={() => toggleCompanyExpansion(companyName)}
												>
													<div className='flex items-center'>
														{expandedCompanies.has(companyName) ? (
															<ChevronDown className='mr-2 h-4 w-4' />
														) : (
															<ChevronRight className='mr-2 h-4 w-4' />
														)}
														{companyName}
														<span className='ml-2 text-sm text-gray-500'>
															({companyUsers.length} users)
														</span>
													</div>
												</td>
											</tr>

											{/* User rows */}
											{expandedCompanies.has(companyName) &&
												companyUsers
													.filter(user => user.name.toLowerCase() !== 'admin')
													.map((user: User) => {
														const person: Person = {
															id: user.id,
															name: user.name,
															email: user.email,
															phone: user.phone || '',
															company: user.company?.name || companyName,
															projectRole: '',
														};

														return (
															<tr key={user.id} className='hover:bg-gray-50'>
																<td className='border-x border-gray-200 py-2.5 pl-6 text-sm text-gray-900'>
																	<input
																		className='rounded border border-gray-300 text-emerald-800 focus:border-gray-300 focus:ring-0'
																		type='checkbox'
																		checked={selectedUserIds.has(user.id)}
																		onChange={() => handleUserToggle(user.id)}
																		disabled={isLoading}
																	/>
																</td>
																<td className='px-3 py-2.5 text-sm text-gray-900'>
																	{user.name}
																</td>
																<td className='px-3 py-2.5 text-sm text-gray-500'>
																	{user.phone || '-'}
																</td>
																<td className='px-3 py-2.5 text-sm text-gray-500'>
																	{user.email}
																</td>
																<td className='px-3 py-2.5 text-sm text-gray-500'>
																	{user.company?.name || companyName}
																</td>
																{addTeamSelected && (
																	<td className='border-r border-gray-200 px-3 py-2.5 text-sm text-gray-500'>
																		<select
																			onChange={e =>
																				handleUpdate(e.target.value, user.id)
																			}
																			className='w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
																			disabled={
																				user.roles?.[0]?.name === 'Admin' ||
																				user.roles?.[0]?.name ===
																					'Super Admin' ||
																				isLoading
																			}
																			defaultValue={user.roles?.[0]?.id || ''}
																		>
																			<option value=''>Select Role</option>
																			{roles.map((role: Role) => (
																				<option
																					key={role.id}
																					className='capitalize'
																					value={role.id}
																				>
																					{role.name}
																				</option>
																			))}
																		</select>
																	</td>
																)}
															</tr>
														);
													})}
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
