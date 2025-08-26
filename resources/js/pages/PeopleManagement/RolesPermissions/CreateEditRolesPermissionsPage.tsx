import _app from '@/pages/_app';
import React, { Suspense } from 'react';
import CreateEditRolesPermissionsForm from '@/components/A_people-management/roles-permissions/CreateEditRolesPermissionsForm';
import { Head } from '@inertiajs/react';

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
	roleId: number;
	roleName: string;
	roleStatus: string;
	roleDescription: string;
	selectedPermissions: Record<string, string>;
}

interface Permission {
	section: string;
	parent: string | null;
}

export default function CreateEditRolesPermissionsPage({
	permissions,
	role,
}: {
	permissions: Permission[];
	role: Role;
}) {
	const isEdit = !!role;
	return (
		<>
			<Head title={isEdit ? "Edit Role" : "Create Role"} />
			<Suspense fallback={<div>Loading...</div>}>
				<div className='px-4'>
					<div className='flex sm:ml-16 sm:mt-0 sm:flex-none'>
						<CreateEditRolesPermissionsForm permissions={permissions} role={role} />
					</div>
				</div>
			</Suspense>
		</>
	);
}

CreateEditRolesPermissionsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
