import React, { useEffect, useMemo, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';

import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import { Toast } from '@/utils/toast';
import AppTable from '@/components/A_shared/AppTable';
import axios from 'axios';
import DirectorySearchFilter from '@/components/A_people-management/directory/form/DirectorySearchFilter';

interface User {
	id: number;
	name: string;
	email: string;
	created_at: string;
	roles: { name: string }[];
	employeeType?: string;
}
interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

const headers: { key: keyof User | 'actions'; label: string }[] = [
	{ key: 'name', label: 'Name' },
	{ key: 'email', label: 'Email' },
	{ key: 'created_at', label: 'Created At' },
	{ key: 'roles', label: 'Role' },
	{ key: 'actions', label: 'Action' },
];

export default function UserListView() {
	const { auth } = usePage().props as unknown as { auth: Auth };
	const [isLoading, setIsLoading] = React.useState(true);
	const [isReverting, setIsReverting] = useState(false);
	const [users, setUsers] = useState<User[]>([]);
	const [searchTerm, setSearchTerm] = useState('');
	const [selectedRole, setSelectedRole] = useState('');

	if (auth.user.permissions.includes('directory.none')) {
		return null;
	}

	const handleRemoveUser = (userId: number) => {
		setIsReverting(true);
		router.delete(`/directory/user/${userId}`, {
			onSuccess: () => {
				Toast.success('User removed successfully');
				fetchUsers();
				setIsReverting(false);
				setIsLoading(true);
			},
			onError: errors => {
				Toast.error(errors?.email || 'Failed to remove user');
				setIsReverting(false);
			},
		});
	};

	const renderCell = (key: keyof User | 'actions', value: any, row: User) => {
		if (key === 'roles') {
			return row.roles.length ? row.roles[0].name : 'No Role';
		}

		if (key === 'actions' && !auth.user.permissions.includes('directory.user.read-only')) {
			return (
				<AlertDialog>
					<AlertDialogTrigger asChild>
						<span className='cursor-pointer text-sm font-medium text-rose-600'>Revert Invite</span>
					</AlertDialogTrigger>
					<AlertDialogContent>
						<AlertDialogHeader>
							<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
							<AlertDialogDescription>
								This action cannot be undone. This will permanently remove the user.
							</AlertDialogDescription>
						</AlertDialogHeader>
						<AlertDialogFooter>
							<AppOutlineButton
								title='Cancel'
								onClick={() =>
									router.get(`/people-management/directory-list/${row.employeeType || 'user'}s`)
								}
							/>
							<AppButtonSolid
								title={isReverting ? 'Reverting...' : 'Revert Invite'}
								onClick={() => handleRemoveUser(row.id)}
								disabled={isReverting}
								className={isReverting ? 'opacity-50' : ''}
							/>
						</AlertDialogFooter>
					</AlertDialogContent>
				</AlertDialog>
			);
		}

		return value || '-';
	};

	const fetchUsers = async () => {
		setIsLoading(true);
		const response = await axios.get(route('users-entries', { limit: '0-10' }));
		if (response.data.users) {
			setUsers(response.data.users);
		}
		setIsLoading(false);
	};

	useEffect(() => {
		fetchUsers();
	}, []);

	// 🔹 Extract unique roles
	const roleOptions = useMemo(() => {
		const roles = users.flatMap(user => user.roles.map(role => role.name));
		return Array.from(new Set(roles));
	}, [users]);

	// 🔍 Filtered users
	const filteredUsers = useMemo(() => {
		return users.filter(user => {
			const matchesSearch = (user.name + user.email + (user.roles[0]?.name || ''))
				.toLowerCase()
				.includes(searchTerm.toLowerCase());

			const matchesRole = selectedRole
				? user.roles.some(role => role.name === selectedRole)
				: true;

			return matchesSearch && matchesRole;
		});
	}, [searchTerm, selectedRole, users]);

	return (
		<div className='mt-0'>
			{/* Search and Dropdown Filters */}
			<div className='mb-4 flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-2 sm:space-y-0'>
				<DirectorySearchFilter
					onSearch={setSearchTerm}
					onRoleChange={setSelectedRole}
					roleOptions={roleOptions}
					directoryType={'users'}
				/>
			</div>

			{/* User Table */}
			<div className='inline-block min-w-full py-2 align-middle'>
				<div className='max-w-full overflow-auto'>
					<AppTable headers={headers} data={filteredUsers} renderCell={renderCell} isLoading={isLoading} />
				</div>
			</div>
		</div>
	);
}
