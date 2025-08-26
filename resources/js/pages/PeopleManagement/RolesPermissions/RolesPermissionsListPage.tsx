import _app from '@/pages/_app';
import React, { Suspense } from 'react';
import { Link, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import RolesPermissionsListView from '@/components/A_people-management/roles-permissions/RolesPermissionsListView';
import { usePage } from '@inertiajs/react';

interface Role {
	id: number;
	name: string;
	guard_name: string;
	created_at: string;
	updated_at: string;
	status: string;
	note: string | null;
	is_primary: boolean;
	can_delete: boolean;
}

export default function RolesPermissionsPage({ roles }: { roles: Role[] }) {
	const { auth } = usePage().props as any;

	// Return empty page if user has no access
	if (auth.user.permissions.includes('permissions.none')) {
		return <></>;
	}

	// Check for read-only permission
	const isReadOnly = auth.user.permissions.includes('permissions.read-only');

	return (
		<>
			<Head title='Roles & Permissions' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Roles & Permissions</h2>
						<p className='text-muted-foreground'>Manage roles and permissions for your team members.</p>
					</div>
					{!isReadOnly && (
						<div className='flex items-center space-x-2'>
							<Link href='/people-management/roles-permissions-list/create'>
								<Button variant='default' size='sm' className='h-9'>
									<Plus className='mr-2 h-4 w-4' />
									Create Role
								</Button>
							</Link>
						</div>
					)}
				</div>

				<Suspense fallback={<div>Loading...</div>}>
					<RolesPermissionsListView roles={roles.filter(role => role.name !== 'Admin')} />
				</Suspense>
			</div>
		</>
	);
}

RolesPermissionsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
