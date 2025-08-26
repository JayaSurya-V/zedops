import React, { useState } from 'react';
import { XIcon } from 'lucide-react';
import { Link, router } from '@inertiajs/react';
import PermissionSettings from '@/components/A_people-management/roles-permissions/PermissionSettings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Toast } from '@/utils/toast';

interface Role {
	id: number;
	roleId: number;
	name: string;
	guard_name: string;
	created_at: string;
	updated_at: string;
	status: string;
	note: string | null;
	is_primary: boolean;
	can_delete: boolean;
	roleName: string;
	roleStatus: string;
	roleDescription: string;
	selectedPermissions: Record<string, string>;
}

interface Permission {
	section: string;
	parent: string | null;
}

const MODULE_PERMISSION = [
	{ id: 1, name: 'No Access', description: 'User does not see any data including the Menu / Field Name' },
	{
		id: 2,
		name: 'Full Access (All Data)',
		description: 'User can see and edit all records created by them and other Users',
	},
	{
		id: 3,
		name: 'Full Access (Own Data)',
		description: 'User can see and edit all records created only by them',
	},
	{
		id: 4,
		name: 'Read Only',
		description: 'User can see all records created by them and others but cannot edit records',
	},
];

// const permissionMethods = [
// 	{ section: 'Project', parent: null },
// 	{ section: 'Documents', parent: null },
// 	{ section: 'Directory', parent: null },
// 	{ section: 'Permission', parent: null },
// 	{ section: 'Company', parent: 'Directory' },
// 	{ section: 'Vendor', parent: 'Directory' },
// 	{ section: 'Contractor', parent: 'Directory' },
// ];

const permissionsOptions = [
	{ id: 'read-only', title: 'Read Only' },
	{ id: 'own-data', title: 'Full Access (Own Data)' },
	{ id: 'all-data', title: 'Full Access (All Data)' },
	{ id: 'none', title: 'No Access' },
];

export default function CreateEditRolesPermissionsForm({
	permissions,
	role,
}: {
	permissions: Permission[];
	role: Role;
}) {
	const currentPath = window.location.pathname;
	const lastSegment = currentPath.substring(currentPath.lastIndexOf('/') + 1);

	const [formData, setFormData] = useState({
		roleName: role?.roleName,
		roleStatus: role?.roleStatus || 'active',
		roleDescription: role?.roleDescription,
		selectedPermissions: {
			...role?.selectedPermissions,
		} as Record<string, string>,
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
	};

	const handleSelectChange = (name: string, value: string) => {
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
	};

	const handleSubmit = () => {
		router.post('/permission/store', formData, {
			onSuccess: () => {
				Toast.success('Role created successfully');
				router.get('/people-management/roles-permissions-list');
			},
			onError: errors => {
				Toast.error(Object.values(errors)[0] || 'Role creation failed');
			},
		});
	};

	const handleUpdate = () => {
		router.post(
			`/permission/update-role/${role.roleId}`,
			{ ...formData },
			{
				onSuccess: () => {
					setTimeout(() => {
						router.get('/permission');
					}, 600);
					Toast.success('Role updated successfully');
				},
				onError: errors => {
					Toast.error(Object.values(errors)[0] || 'Role update failed');
				},
			}
		);
	};

	return (
		<div className='mx-auto mt-6 max-w-3xl'>
			<div className='flex items-center justify-between px-4 sm:px-0'>
				<div>
					<h1 className='text-xl font-bold capitalize text-gray-900'>Role & Permission</h1>
					<p className='mt-2 text-sm text-gray-700'>Manage roles and permissions for your team members</p>
				</div>
				<Link href={'/people-management/roles-permissions-list'}>
					<Button variant='ghost' size='icon' className='mt-1 text-gray-600 hover:text-gray-900'>
						<XIcon size={25} />
					</Button>
				</Link>
			</div>

			<div className='mx-auto space-y-12'>
				<div className='grid grid-cols-1 gap-6'>
					<div className='grid grid-cols-1 gap-y-8 pt-6'>
						<div className='grid grid-cols-2 gap-x-6 gap-y-8'>
							<div className='bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl md:col-span-2'>
								<div className='px-4 py-6 sm:p-8'>
									<div className='grid grid-cols-2 gap-x-6 gap-y-8'>
										<div>
											<Label
												htmlFor='roleName'
												className='block text-xs font-medium text-gray-800'
											>
												Role Name
											</Label>
											<div className='mt-2'>
												<Input
													id='roleName'
													name='roleName'
													value={formData.roleName}
													onChange={handleChange}
												/>
											</div>
										</div>

										<div>
											<Label
												htmlFor='roleStatus'
												className='block text-xs font-medium text-gray-800'
											>
												Role Status
											</Label>
											<div className='mt-2'>
												<Select
													value={formData.roleStatus}
													onValueChange={value => handleSelectChange('roleStatus', value)}
												>
													<SelectTrigger id='roleStatus' className='capitalize'>
														<SelectValue placeholder='Select status' />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value='active' className='capitalize'>
															active
														</SelectItem>
														<SelectItem value='inactive' className='capitalize'>
															inactive
														</SelectItem>
													</SelectContent>
												</Select>
											</div>
										</div>

										<div className='col-span-2 -mt-2'>
											<Label
												htmlFor='roleDescription'
												className='block text-xs font-medium text-gray-800'
											>
												Role Description
											</Label>
											<div className='mt-2'>
												<Textarea
													id='roleDescription'
													name='roleDescription'
													value={formData.roleDescription}
													onChange={handleChange}
												/>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div className='grid grid-cols-2 gap-x-6 gap-y-8'>
						<div className='bg-white pb-1 shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl md:col-span-2'>
							<div className='flex items-center justify-between sm:px-0'>
								<div className={'w-full px-8 py-5'}>
									<h1 className='font-semibold text-gray-900'>Module Permission</h1>
									<div className='mt-4 w-full items-center rounded bg-gray-200 px-4 py-2.5'>
										{MODULE_PERMISSION.map(permission => (
											<div key={permission.id} className='py-0.5 text-sm/6'>
												<strong className='font-semibold'>{permission.name} &nbsp;</strong>
												<svg
													viewBox='0 0 2 2'
													aria-hidden='true'
													className='mx-2 inline size-0.5 fill-current'
												>
													<circle r={1} cx={1} cy={1} />
												</svg>
												&nbsp; <span className='text-gray-700'>{permission.description}</span>
											</div>
										))}
									</div>
								</div>
							</div>

							<PermissionSettings
								permissionMethods={permissions}
								permissionsOptions={permissionsOptions}
								formData={formData}
								setFormData={setFormData}
							/>
						</div>
					</div>
				</div>
			</div>

			<div className='flex items-center justify-end gap-x-3 px-4 py-4 sm:px-8'>
				<Button variant='outline' onClick={() => router.get('/people-management/roles-permissions-list')}>
					Cancel
				</Button>
				<Button onClick={!role?.roleId ? handleSubmit : handleUpdate}>
					{!role?.roleId ? 'Create Role' : 'Update Role'}
				</Button>
			</div>
		</div>
	);
}
