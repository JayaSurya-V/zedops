import _app from '@/pages/_app';
import React, { Suspense, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import { ArrowLeftIcon } from '@heroicons/react/16/solid';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import EmployeeFormFields from '@/components/A_people-management/directory/form/EmployeeFormFields';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import CVC_EmployeeListView from '@/components/A_people-management/directory/list-view/CVC_EmployeeListView';
import { Toast } from '@/utils/toast';
import { PlusIcon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DirectoryBulkUploadForm from '@/components/A_people-management/directory/form/DirectoryBulkUploadForm';
import { ValidationErrorsDisplay } from '@/components/A_people-management/directory/ValidationErrorsDisplay';
import { Button } from '@/components/ui';

interface Employee {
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

interface Company {
	id: number;
	email: string;
	name: string;
	phone: string;
	address: string;
	city: string | null;
	country_state: string | null;
	zip: string | null;
	website: string;
	industry_type: string;
	dynamic_values: Record<string, unknown> | unknown[] | null;
	deleted_at: string | null;
	created_at: string;
	updated_at: string;
	created_by: number;
}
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

export default function VendorEmployeeListPage({ company }: { company: Company }) {
	const [open, setOpen] = useState<boolean>(false);
	const [tab, setTab] = useState('create');
	const [refresh, setRefresh] = useState(false);
	const [formData, setFormData] = useState({
		company_id: '',
		firstName: '',
		lastName: '',
		email: '',
		phone: '',
		jobTitle: '',
		classification: '',
		emergencyContactName: '',
		emergencyContactRelationship: '',
		emergencyContactPhone: '',
		dynamic_values: [],
	});
	const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
	};

	const handleSubmit = () => {
		setIsSubmitting(true);
		const endpoint = '/directory/employee/store';
		router.post(
			endpoint,
			{
				...formData,
				employment_type: 'vendor',
				company_id: company.id,
				branch_id: null,
			},
			{
				onSuccess: () => {
					Toast.formSuccess('Employee added successfully');
					setOpen(false);
					router.get(`/people-management/directory-list/vendor/${company.id}/employees`);
				},
				onError: errors => {
					Toast.formError(errors?.email || 'Failed to add employee');
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			}
		);
	};

	return (
		<div className='items-start justify-between gap-x-8 gap-y-4 bg-gray-100 px-6 py-3'>
			<ValidationErrorsDisplay errors={validationErrors} currentPath={'vendor-employees'} />
			<Suspense fallback={<div>Loading...</div>}>
				<div className='mx-auto rounded bg-white shadow'>
					<div className='border-b p-6'>
						<Breadcrumb>
							<BreadcrumbList>
								<BreadcrumbItem>
									<BreadcrumbLink>
										<Link href='/people-management/directory-list/vendors'>Directory</Link>
									</BreadcrumbLink>
								</BreadcrumbItem>
								<BreadcrumbSeparator />
								<BreadcrumbItem>
									<BreadcrumbLink>
										<Link href='/people-management/directory-list/vendors'>Vendors</Link>
									</BreadcrumbLink>
								</BreadcrumbItem>
								<BreadcrumbSeparator />
								<BreadcrumbItem>
									<BreadcrumbPage>{company.name}</BreadcrumbPage>
								</BreadcrumbItem>
							</BreadcrumbList>
						</Breadcrumb>
					</div>

					<div className='px-6 pt-3'>
						<div className='mt-1 sm:flex sm:items-center'>
							<ArrowLeftIcon
								className={'mr-7 size-6 cursor-pointer text-gray-900'}
								onClick={() => router.get(`/people-management/directory-list/vendors`)}
							/>
							<div className='sm:flex-auto'>
								<h1 className='text-xl font-bold text-gray-900'>{company.name} Employees</h1>
							</div>
							<div className='mt-4 flex sm:ml-16 sm:mt-0 sm:flex-none'>
								<Button className={'capitalize'} onClick={() => setOpen(!open)}>
									<PlusIcon className='mr-2 mt-0.5 size-4' />
									Create Employee
								</Button>
							</div>
						</div>
					</div>

					<CVC_EmployeeListView refresh={refresh} companyId={company.id} currentPath='vendor' />

					<DrawerWrapperRight open={open} setOpen={setOpen} title='Create Vendor Employee'>
						<div className='space-y-4 pt-7'>
							<Tabs defaultValue='create' value={tab} onValueChange={setTab} className='-mt-3 w-full'>
								<TabsList className='mx-4 flex'>
									<TabsTrigger
										value='create'
										className='flex-1 rounded py-3 text-sm font-semibold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
									>
										Create Manually
									</TabsTrigger>
									<TabsTrigger
										value='bulk'
										className='flex-1 rounded py-3 text-sm font-semibold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
									>
										Bulk Upload
									</TabsTrigger>
								</TabsList>

								<TabsContent value='create' className='animate-fade-in'>
									<div className='mt-6'>
										<form>
											<EmployeeFormFields
												currentPath='employees'
												formData={formData}
												handleChange={handleChange}
											/>
										</form>

										<div className='flex items-center justify-end gap-x-3 px-4 py-4 sm:px-8'>
											<AppOutlineButton
												disabled={isSubmitting}
												className={isSubmitting ? 'opacity-50' : ''}
												title='Cancel'
												onClick={() => setOpen(!open)}
											/>
											<AppButtonSolid
												title={isSubmitting ? 'Creating...' : 'Create Employee'}
												onClick={handleSubmit}
												disabled={isSubmitting}
												className={isSubmitting ? 'opacity-50' : ''}
											/>
										</div>
									</div>
								</TabsContent>
								<TabsContent value='bulk' className='animate-fade-in'>
									<DirectoryBulkUploadForm
										currentPath={'vendor-employees'}
										setOpenDialog={setOpen}
										companyId={company.id}
										setValidationErrors={setValidationErrors}
										setRefresh={setRefresh}
									/>
								</TabsContent>
							</Tabs>
						</div>
					</DrawerWrapperRight>
				</div>
			</Suspense>
		</div>
	);
}

VendorEmployeeListPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
