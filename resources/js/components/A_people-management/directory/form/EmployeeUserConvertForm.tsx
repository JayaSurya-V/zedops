import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useState, useEffect } from 'react';
import AppSolidButton from '@/components/A_shared/AppSolidButton';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import axios from 'axios';
import { router, Link } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { Loader2, SquareArrowOutUpRight } from 'lucide-react';

export default function EmployeeUserConvertForm({
	id,
	setOpen,
}: {
	id: string | number;
	setOpen: (open: boolean) => void;
}) {
	const [selectedRole, setSelectedRole] = useState<string | null>(null);
	const [employeeData, setEmployeeData] = useState<any>(null);
	const [permissions, setPermissions] = useState<any[]>();
	const [isLoading, setIsLoading] = useState(false);
	const [isFetchingRoles, setIsFetchingRoles] = useState(true);
	const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);
	const [actionLoading, setActionLoading] = useState({
		convert: false,
		remove: false,
		update: false,
	});

	const filteredPermissions = (selectedRole: string) => {
		return employeeData?.roles.find((role: any) => role.id.toString() == selectedRole).permissions;
	};

	const handleRoleChange = (value: string) => {
		setIsLoadingPermissions(true);
		setSelectedRole(value);
		try {
			setPermissions(filteredPermissions(value));
		} catch (error) {
			Toast.error('Failed to load permissions');
		} finally {
			setIsLoadingPermissions(false);
		}
	};

	useEffect(() => {
		const fetchData = async () => {
			setIsFetchingRoles(true);
			try {
				const response = await axios.get(`/directory/user/${id}`);
				setEmployeeData(response.data);
				if (response?.data?.user?.user?.roles && response?.data?.user?.user?.roles.length > 0) {
					const roleId = response.data.user.user.roles[0].id;
					setSelectedRole(roleId);
					const roleWithPermissions = response.data.roles.find(
						(role: any) => role.id.toString() === roleId.toString()
					);
					if (roleWithPermissions) {
						setPermissions(roleWithPermissions.permissions);
					}
				}
			} catch (error) {
				console.error('Error fetching employee data:', error);
				Toast.error('Failed to fetch employee data');
			} finally {
				setIsFetchingRoles(false);
			}
		};
		fetchData();
	}, [id, isLoading]);

	const handleSubmit = () => {
		setActionLoading(prev => ({ ...prev, convert: true }));
		router.post(
			route('directoryConvertUser', id),
			{
				roleId: selectedRole,
			},
			{
				onSuccess: () => {
					Toast.success('User converted successfully');
					setIsLoading(!isLoading);
					setActionLoading(prev => ({ ...prev, convert: false }));
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || 'Failed to convert user');
					setActionLoading(prev => ({ ...prev, convert: false }));
				},
			}
		);
	};

	const handleRemove = () => {
		setActionLoading(prev => ({ ...prev, remove: true }));
		router.delete(`/directory/user/${employeeData?.user?.user_id}`, {
			onSuccess: () => {
				Toast.success('User removed successfully');
				setSelectedRole(null);
				setPermissions([]);
				setOpen(false);
				setActionLoading(prev => ({ ...prev, remove: false }));
			},
			onError: error => {
				Toast.error('Failed to remove user');
				setActionLoading(prev => ({ ...prev, remove: false }));
			},
		});
	};

	const handleUpdate = () => {
		setActionLoading(prev => ({ ...prev, update: true }));
		router.post(
			`/directory/user/update-role`,
			{
				roleId: selectedRole,
				userId: employeeData?.user?.user_id,
			},
			{
				onSuccess: () => {
					Toast.success('User updated successfully');
					setOpen(false);
					setActionLoading(prev => ({ ...prev, update: false }));
				},
				onError: error => {
					Toast.error('Failed to update user');
					setActionLoading(prev => ({ ...prev, update: false }));
				},
			}
		);
	};

	const companyDetails = (company: {
		name: string;
		email: string;
		phone: string;
		address: string;
		city: string;
		state: string;
		zip: string;
		website: string;
	}) => {
		return (
			<div className='border-t border-gray-100'>
				<dl className='divide-y divide-gray-100'>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'> Name</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>{company?.name}</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'> Email</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>{company?.email}</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'> Phone</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>{company?.phone}</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'> Address</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>{company?.address}</dd>
					</div>
					{company?.city && (
						<div className='grid grid-cols-3 gap-4 px-6 py-2'>
							<dt className='text-sm font-medium text-gray-900'> City</dt>
							<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>{company?.city}</dd>
						</div>
					)}
					{company?.state && (
						<div className='grid grid-cols-3 gap-4 px-6 py-2'>
							<dt className='text-sm font-medium text-gray-900'> State</dt>
							<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>{company?.state}</dd>
						</div>
					)}
					{company?.zip && (
						<div className='grid grid-cols-3 gap-4 px-6 py-2'>
							<dt className='text-sm font-medium text-gray-900'> Zip</dt>
							<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>{company?.zip}</dd>
						</div>
					)}
					{company?.website && (
						<div className='grid grid-cols-3 gap-4 px-6 py-2'>
							<dt className='text-sm font-medium text-gray-900'> Website</dt>
							<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>{company?.website}</dd>
						</div>
					)}
				</dl>
			</div>
		);
	};

	return (
		<div className='overflow-hidden bg-white pb-8 shadow-sm sm:rounded-lg'>
			<div className='bg-gray-100 px-6 py-4'>
				<h3 className='text-sm font-bold text-gray-900'>Login Details</h3>
			</div>
			<div className='border-t border-gray-100'>
				<dl className='divide-y divide-gray-100'>
					<div className='grid grid-cols-3 gap-4 px-6 py-3'>
						<dt className='text-sm font-medium text-gray-900'>Select Role</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							<div className='relative flex items-center space-x-2'>
								<Select
									onValueChange={handleRoleChange}
									value={selectedRole || undefined}
									disabled={isFetchingRoles || actionLoading.convert || actionLoading.update}
								>
									<SelectTrigger
										className={`h-[35px] w-[180px] border-gray-300 shadow-sm focus:ring-0 focus:ring-offset-0 ${
											isFetchingRoles || actionLoading.convert || actionLoading.update
												? 'cursor-not-allowed opacity-50'
												: ''
										}`}
									>
										{isFetchingRoles ? (
											<div className='flex items-center'>
												<Loader2 className='mr-2 h-4 w-4 animate-spin' />
												<span>Loading roles...</span>
											</div>
										) : (
											<SelectValue placeholder='Select a role' />
										)}
									</SelectTrigger>
									<SelectContent>
										{employeeData?.roles?.map((item: any) => (
											<SelectItem key={item.id} value={item.id}>
												{item.name}
											</SelectItem>
										))}
									</SelectContent>

									{employeeData?.roles?.length === 0 && (
										<Link
											href='/people-management/roles-permissions-list'
											className='ml-2'
											target='_blank'
										>
											<SquareArrowOutUpRight className='h-4 w-4 cursor-pointer text-gray-500 hover:text-blue-600' />
										</Link>
									)}
								</Select>
							</div>
						</dd>
					</div>
				</dl>
			</div>
			{/* <div className='grid grid-cols-3 gap-4 px-6 py-3'>
					<dt className='text-sm font-medium text-gray-900'>Permissions</dt>
					<dd className='mt-1 text-sm text-gray-700 sm:col-span-2 sm:mt-0'>
						<div className='flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase text-gray-700'>
								{isLoadingPermissions ? (
									<div className='flex items-center text-gray-500'>
										<Loader2 className='mr-2 h-4 w-4 animate-spin' />
										<span>Loading permissions...</span>
									</div>
								) : permissions && permissions.length > 0 ? (
									permissions.map((item: any) => (
										<div key={item.id} className='flex items-center space-x-2'>
											<div className={'text-emerald-600'}>{item.name}</div>
											<Separator orientation='vertical' />
										</div>
									))
								) : (
									<span className='text-gray-500'>No permissions available</span>
								)}
							</div>
						</dd>
					</div>
				</dl>
			</div> */}

			<div className='mx-auto mt-3 flex w-full items-center justify-center py-2'>
				{employeeData?.user?.user_id && (
					<>
						<AppOutlineButton
							onClick={handleRemove}
							title={actionLoading.remove ? 'Removing...' : 'Remove Access'}
							disabled={actionLoading.remove || actionLoading.update}
							className={actionLoading.remove ? 'cursor-not-allowed opacity-50' : ''}
						/>
						<AppSolidButton
							onClick={handleUpdate}
							title={actionLoading.update ? 'Updating...' : 'Update Access'}
							disabled={actionLoading.remove || actionLoading.update}
							className={actionLoading.update ? 'cursor-not-allowed opacity-50' : '' + 'ml-2'}
						/>
					</>
				)}
				{!employeeData?.user?.user_id && (
					<AppSolidButton
						onClick={handleSubmit}
						title={actionLoading.convert ? 'Adding...' : 'Add Access'}
						disabled={actionLoading.convert}
						className={actionLoading.convert ? 'cursor-not-allowed opacity-50' : '' + 'ml-2'}
					/>
				)}
			</div>

			<div className='mt-8 bg-gray-100 px-6 py-4'>
				<h3 className='text-sm font-bold text-gray-900'>Personal Details</h3>
			</div>
			<div className='border-t border-gray-100'>
				<dl className='divide-y divide-gray-100'>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'>First Name</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.first_name}
						</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'>Last Name</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.last_name}
						</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'>Phone</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.phone}
						</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'>Email Address</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.email}
						</dd>
					</div>
				</dl>
			</div>

			<div className='mt-4 bg-gray-100 px-6 py-4'>
				<h3 className='text-sm font-bold text-gray-900'>Employment Details</h3>
			</div>
			<div className='border-t border-gray-100'>
				<dl className='divide-y divide-gray-100'>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'>Job Title</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.job_title}
						</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'>Employment Type</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.employment_type}
						</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'>Classification</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.classification}
						</dd>
					</div>
				</dl>
			</div>

			<div className='mt-4 bg-gray-100 px-6 py-4'>
				<h3 className='text-sm font-bold text-gray-900'>Emergency Contact Details</h3>
			</div>
			<div className='border-t border-gray-100'>
				<dl className='divide-y divide-gray-100'>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'> Name</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.emergency_contact_name}
						</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'> Number</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.emergency_contact_phone}
						</dd>
					</div>
					<div className='grid grid-cols-3 gap-4 px-6 py-2'>
						<dt className='text-sm font-medium text-gray-900'>Relationship Type</dt>
						<dd className='mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							{employeeData?.user?.emergency_contact_relationship}
						</dd>
					</div>
				</dl>
			</div>

			<div className='mt-4 bg-gray-100 px-6 py-4'>
				<h3 className='text-sm font-bold text-gray-900'>Company Details</h3>
			</div>
			{employeeData?.user?.company && companyDetails(employeeData?.user?.company)}
			{employeeData?.user?.contractor && companyDetails(employeeData?.user?.contractor)}
			{employeeData?.user?.vendor && companyDetails(employeeData?.user?.vendor)}
		</div>
	);
}
