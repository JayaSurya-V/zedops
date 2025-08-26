import _app from '@/pages/_app';
import React, { Suspense, useEffect, useState } from 'react';
import { Link, router, usePage, Head } from '@inertiajs/react';
import { UserIcon, UserGroupIcon, BriefcaseIcon, SquaresPlusIcon } from '@heroicons/react/24/solid';

import DirectoryStatView from '@/components/A_people-management/directory/DirectoryStatView';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';

import UserListView from '@/components/A_people-management/directory/list-view/UserListView';
import EmployeeListView from '@/components/A_people-management/directory/list-view/EmployeeListView';
import ContractorsListView from '@/components/A_people-management/directory/list-view/ContractorsListView';
import VendorListView from '@/components/A_people-management/directory/list-view/VendorListView';
import CustomerListView from '@/components/A_people-management/directory/list-view/CustomerListView';

import EmployeeFormFields from '@/components/A_people-management/directory/form/EmployeeFormFields';
import ContractorVendorFormFields from '@/components/A_people-management/directory/form/ContractorVendorFormFields';
import CustomerFormFields from '@/components/A_people-management/directory/form/CustomerFormFields';
import { Toast } from '@/utils/toast';
import { PlusIcon, Loader2 } from 'lucide-react';
import { Loader } from '@/components/A_shared/loader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DirectoryBulkUploadForm from '@/components/A_people-management/directory/form/DirectoryBulkUploadForm';
import { Button } from '@/components/ui/button';
import { ValidationErrorsDisplay } from '@/components/A_people-management/directory/ValidationErrorsDisplay';
import { DirectoryStatViewProps } from '@/interface/directory.interface';
import axios from 'axios';
import { ShimmerCards } from '@/components/A_shared/Shimmer';

interface ValidationError {
	error: string;
	record: {
		row: number;
		first_name?: string;
		last_name?: string;
		name?: string;
		email?: string;
		phone?: string;
		job_title?: string;
		classification?: string;
		emergency_contact?: string;
		emergency_contact_name?: string;
		emergency_contact_phone?: string;
		emergency_contact_relationship?: string;
		address?: string;
		city?: string;
		country_state?: string;
		state?: string;
		zip?: string | number;
		postal_code?: string | number;
		website?: string;
		industry_type?: string;
		country?: string;
	};
}

const initialFormState = {
	employees: {
		first_name: '',
		last_name: '',
		emp_id: '',
		email: '',
		phone: '',
		job_title: '',
		classification: '',
		emergency_contact: '',
		emergency_contact_relationship: '',
		emergency_contact_phone: '',
		dynamic_values: [],
	},
	contractors: {
		name: '',
		email: '',
		phone: '',
		address: '',
		industry_type: '',
		website: '',
		dynamic_values: [],
		material_category: [],
	},
	vendors: {
		name: '',
		email: '',
		phone: '',
		address: '',
		industry_type: '',
		website: '',
		dynamic_values: [],
		material_category: [],
	},
	clients: {
		name: '',
		email: '',
		phone: '',
		address_line1: '',
		address_line2: '',
		city: '',
		state: '',
		postal_code: '',
		country: '',
		dynamic_values: [],
	},
};

interface User {
	id: number;
	user_id: number | null;
	branch_id: number | null;
	company_id: number;
	first_name: string;
	last_name: string;
	email: string;
	phone: string;
	employment_type: string;
	job_title: string;
	classification: string;
	manager_id: number | null;
	emergency_contact_name: string;
	emergency_contact_relationship: string;
	emergency_contact_phone: string;
	dynamic_values: Record<string, unknown> | unknown[] | null;
	is_user: boolean;
	emp_id: string;
	deleted_at: string | null;
	created_at: string;
	updated_at: string;
	created_by: number;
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

export default function DirectoryListPage({ users }: { users: User[] }) {
	const { url, props } = usePage();
	const { auth }: { auth: Auth } = props as unknown as { auth: Auth };
	const currentPath = window.location.pathname.split('/').pop();
	const [tab, setTab] = useState('create');
	const [isLoading, setIsLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [analytics, setAnalytics] = useState<DirectoryStatViewProps['analytics']>([
		{
			name: 'Total Users',
			value: 0,
			icon: 'UserCircle',
		},
		{
			name: 'Total Employees',
			value: 0,
			icon: 'Users',
		},
		{
			name: 'Contractors',
			value: 0,
			unit: 'contractors with 20 employees',
			icon: 'Briefcase',
		},
		{
			name: 'Vendors',
			value: 0,
			unit: 'contractors with 04 employees',
			icon: 'Building2',
		},
		{
			name: 'Clients',
			value: 0,
			unit: '',
			icon: 'UserRound',
		},
	]);
	const [isFormValid, setIsFormValid] = useState<Record<string, boolean>>({
		employees: false,
		contractors: false,
		vendors: false,
		clients: false,
	});

	// Build the directory list menu based on permissions
	const directoryListMenu = [
		...(auth.user.permissions.includes('directory.user.none')
			? []
			: [
					{
						name: 'Users',
						href: 'users',
						component: <> {currentPath === 'users' && <UserListView />}</>,
						icon: <UserIcon className='mr-2 mt-1.5 size-4' />,
					},
				]),
		// Only add the Employees tab if the user has access
		...(auth.user.permissions.includes('directory.employee.none')
			? []
			: [
					{
						name: 'Employees',
						href: 'employees',
						component: (
							<> {currentPath === 'employees' && <EmployeeListView currentPath={currentPath} />}</>
						),
						icon: <UserGroupIcon className='mr-2 mt-1.5 size-4' />,
					},
				]),
		...(auth.user.permissions.includes('directory.contractor.none')
			? []
			: [
					{
						name: 'Contractors',
						href: 'contractors',
						component: (
							<> {currentPath === 'contractors' && <ContractorsListView currentPath={currentPath} />}</>
						),
						icon: <BriefcaseIcon className='mr-2 mt-1.5 size-4' />,
					},
				]),
		...(auth.user.permissions.includes('directory.vendor.none')
			? []
			: [
					{
						name: 'Vendors',
						href: 'vendors',
						component: <> {currentPath === 'vendors' && <VendorListView currentPath={currentPath} />}</>,
						icon: <SquaresPlusIcon className='mr-2 mt-1.5 size-4' />,
					},
				]),
		...(auth.user.permissions.includes('directory.customer.none')
			? []
			: [
					{
						name: 'Clients',
						href: 'clients',
						component: <> {currentPath === 'clients' && <CustomerListView currentPath={currentPath} />}</>,
						icon: <UserGroupIcon className='mr-2 mt-1.5 size-4' />,
					},
				]),
	];

	const [selectedMenu, setSelectedMenu] = useState(directoryListMenu[0]);
	const [openDialog, setOpenDialog] = useState(false);
	const [formData, setFormData] = useState(
		initialFormState[currentPath as 'employees' | 'contractors' | 'vendors' | 'clients'] || {}
	);
	const [searchTerm, setSearchTerm] = useState('');
	const validationFailed = localStorage.getItem(`error_bulk_upload_${currentPath}`);
	const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
		validationFailed ? JSON.parse(validationFailed) : []
	);

	useEffect(() => {
		const activeMenu = directoryListMenu.find(menu => menu.href === currentPath);
		if (activeMenu) setSelectedMenu(activeMenu);
	}, [url]);

	const handleChange = (e: { target: { name: string; value: string } }) => {
		const { name, value } = e.target;
		setFormData(prevData => ({ ...prevData, [name]: value }));
	};

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearchTerm(e.target.value);
	};

	const handleSubmit = async () => {
		setIsSubmitting(true);
		const postData = {
			employees: {
				url: '/directory/employee/store',
				data: {
					...formData,
					employment_type: 'internal',
					company_id: auth?.user?.company_id,
					branch_id: null,
				},
				successMessage: 'Employee added successfully',
				errorMessage: 'Failed to add employee',
			},
			contractors: {
				url: '/directory/entity/add',
				data: { ...formData, type: 'contractors' },
				successMessage: 'Contractors added successfully',
				errorMessage: 'Failed to add contractors',
			},
			vendors: {
				url: '/directory/entity/add',
				data: { ...formData, type: 'vendors' },
				successMessage: 'Vendors added successfully',
				errorMessage: 'Failed to add vendors',
			},
			clients: {
				url: '/directory/customer/add',
				data: { ...formData },
				successMessage: 'Client created successfully',
				errorMessage: 'client create failed',
			},
		}[currentPath as 'employees' | 'contractors' | 'vendors' | 'clients'];

		if (postData) {
			await router.post(postData.url, postData.data, {
				onSuccess: () => {
					if (currentPath === 'contractors' || currentPath === 'vendors') setOpenDialog(false);
					Toast.formSuccess(postData.successMessage);
					setFormData(initialFormState[currentPath as 'employees' | 'contractors' | 'vendors' | 'clients']);
					setOpenDialog(false);
					router.visit(`/people-management/directory-list/${currentPath}`);
				},
				onError: errors => {
					Toast.formError(Object.values(errors)[0] || postData.errorMessage);
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			});
		}
	};

	const getFormComponent = () => {
		switch (currentPath) {
			case 'employees':
				return (
					<EmployeeFormFields
						currentPath={currentPath}
						formData={formData}
						handleChange={handleChange}
						setIsFormValid={setIsFormValid}
					/>
				);
			case 'contractors':
			case 'vendors':
				return (
					<ContractorVendorFormFields
						currentPath={currentPath}
						formData={formData}
						handleChange={handleChange}
						setIsFormValid={setIsFormValid}
					/>
				);
			case 'clients':
				return (
					<CustomerFormFields
						currentPath={currentPath}
						formData={formData}
						handleChange={handleChange}
						setIsFormValid={setIsFormValid}
					/>
				);
			default:
				return null;
		}
	};
	const isOnlyDirectoryReadOnly =
		auth.user.permissions.includes('directory.read-only') &&
		!auth.user.permissions.some(p =>
			[
				'directory.employee.read-only',
				'directory.contractor.read-only',
				'directory.vendor.read-only',
				'directory.customer.read-only',
				'directory.user.read-only',
				'directory.employee.full-access',
				'directory.contractor.full-access',
				'directory.vendor.full-access',
				'directory.customer.full-access',
				'directory.user.full-access',
			].includes(p)
		);

	const checkDirectoryPermission = () => {
		if (auth.user.permissions.includes('directory.user.none') && currentPath === 'users') {
			return "You don't have access to user.";
		} else if (auth.user.permissions.includes('directory.vendor.none') && currentPath === 'vendors') {
			return "You don't have access to vendor.";
		} else if (auth.user.permissions.includes('directory.contractor.none') && currentPath === 'contractors') {
			return "You don't have access to contractor.";
		} else if (auth.user.permissions.includes('directory.customer.none') && currentPath === 'clients') {
			return "You don't have access to client.";
		} else {
			return null;
		}
	};

	const fetchAnalytics = async () => {
		setIsLoading(true);
		try {
			const response = await axios.get('/analytics/directory-analytics');
			const data = await response.data;
			setAnalytics(data?.data || {});
		} catch (error) {
			console.error('Failed to fetch analytics:', error);
		} finally {
			setIsLoading(false);
		}
	};
	useEffect(() => {
		fetchAnalytics();
	}, []);
	return (
		<>
			<Head title='Directory' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				{auth.user.permissions.includes('directory.none') ? (
					<div className='flex items-center justify-between space-y-2'>
						<div>
							<h2 className='text-3xl font-bold'>Directory</h2>
							<p className='text-muted-foreground'>You don't have access to the directory</p>
						</div>
					</div>
				) : (
					<>
						<ValidationErrorsDisplay errors={validationErrors} currentPath={currentPath ?? ''} />
						<Suspense>
							{/* Header Section */}
							<div className='flex items-center justify-between space-y-2'>
								<div>
									<h2 className='text-3xl font-bold'>Directory</h2>
									<p className='text-muted-foreground'>Manage and organize all users in the system</p>
								</div>
								{!isOnlyDirectoryReadOnly && (
									<div className='flex items-center gap-4'>
										{currentPath !== 'users' && (
											<>
												{(currentPath === 'employees' &&
													!auth.user.permissions.includes('directory.employee.read-only')) ||
												(currentPath === 'contractors' &&
													!auth.user.permissions.includes(
														'directory.contractor.read-only'
													)) ||
												(currentPath === 'vendors' &&
													!auth.user.permissions.includes('directory.vendor.read-only')) ||
												(currentPath === 'clients' &&
													!auth.user.permissions.includes('directory.customer.read-only')) ? (
													<Button onClick={() => setOpenDialog(true)} className='gap-2'>
														<PlusIcon className='h-4 w-4' />
														{`Create ${currentPath?.slice(0, -1).charAt(0).toUpperCase() + currentPath?.slice(0, -1).slice(1)}`}
													</Button>
												) : null}
											</>
										)}
									</div>
								)}
							</div>

							{/* Stats Section */}
							{isLoading ? <ShimmerCards /> : <DirectoryStatView analytics={analytics} />}

							{!isOnlyDirectoryReadOnly && (
								<>
									<Tabs defaultValue={currentPath || 'users'} className='space-y-4'>
										<TabsList className='bg-gray-100/80'>
											{directoryListMenu.map(item => (
												<TabsTrigger
													key={item.href}
													value={item.href}
													className='data-[state=active]:bg-white data-[state=active]:text-accent data-[state=active]:shadow-sm'
													onClick={() =>
														router.get(`/people-management/directory-list/${item.href}`)
													}
												>
													{item.icon}
													<span className='relative top-[3px]'>{item.name}</span>
												</TabsTrigger>
											))}
										</TabsList>

										<TabsContent
											value={currentPath || 'users'}
											className='rounded-lg border bg-white p-6'
										>
											{selectedMenu.component}
											{checkDirectoryPermission()}
										</TabsContent>
									</Tabs>

									<DrawerWrapperRight
										open={openDialog}
										setOpen={setOpenDialog}
										title={`Create ${currentPath?.slice(0, -1)}`}
									>
										<div className='h-full space-y-4 overflow-y-auto pt-7'>
											<Tabs
												defaultValue='create'
												value={tab}
												onValueChange={setTab}
												className='-mt-3 w-full'
											>
												<TabsList className='mx-4 flex bg-gray-100/80'>
													<TabsTrigger
														value='create'
														className='flex-1 py-3 text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm'
													>
														Create Manually
													</TabsTrigger>
													<TabsTrigger
														value='bulk'
														className='flex-1 py-3 text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm'
													>
														Bulk Upload
													</TabsTrigger>
												</TabsList>

												<TabsContent
													value='create'
													className='animate-fade-in max-h-[calc(100vh-200px)] overflow-y-auto px-4'
												>
													<div className='mt-4'>
														<form className='space-y-6 pb-20'>{getFormComponent()}</form>
														<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
															<Button
																onClick={handleSubmit}
																className='flex w-full items-center justify-center gap-2'
																disabled={
																	isSubmitting ||
																	!isFormValid[
																		currentPath as keyof typeof isFormValid
																	]
																}
															>
																{isSubmitting && (
																	<Loader2 className='h-4 w-4 animate-spin' />
																)}
																{`${isSubmitting ? 'Creating' : 'Create'} ${currentPath?.slice(0, -1)}`}
															</Button>
														</div>
													</div>
												</TabsContent>

												<TabsContent
													value='bulk'
													className='animate-fade-in max-h-[calc(100vh-200px)] overflow-y-auto px-4'
												>
													<DirectoryBulkUploadForm
														currentPath={currentPath ?? ''}
														setOpenDialog={setOpenDialog}
														companyId={
															currentPath === 'employees' ? auth?.user?.company_id : null
														}
														setValidationErrors={setValidationErrors}
													/>
												</TabsContent>
											</Tabs>
										</div>
									</DrawerWrapperRight>
								</>
							)}
						</Suspense>
					</>
				)}
			</div>
		</>
	);
}

DirectoryListPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
