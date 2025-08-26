import React, { useEffect, useMemo, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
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
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import EmployeeFormFields from '@/components/A_people-management/directory/form/EmployeeFormFields';
import { Toast } from '@/utils/toast';
import AppTable from '@/components/A_shared/AppTable';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import { ChevronLeft, ChevronRight, Loader2, TriangleAlert, UserCheck, UserCog, UserRoundCog } from 'lucide-react';
import EmployeeUserConvertForm from '@/components/A_people-management/directory/form/EmployeeUserConvertForm';
import { Button } from '@/components/ui';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import axios from 'axios';
import DirectorySearchFilter from '@/components/A_people-management/directory/form/DirectorySearchFilter';

interface Employee {
	id: string;
	first_name: string;
	last_name: string;
	email: string;
	phone: string;
	type: string;
	job_title: string;
	classification: string;
	emp_id: string;
	is_user: boolean;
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

const TABLE_HEADERS: { key: keyof Employee | 'actions' | 'name'; label: string }[] = [
	{ key: 'name', label: 'Name' },
	{ key: 'email', label: 'Email' },
	{ key: 'phone', label: 'Phone' },
	{ key: 'emp_id', label: 'Employee ID' },
	// { key: 'type', label: 'Type' },
	{ key: 'job_title', label: 'Job Title' },
	{ key: 'classification', label: 'Classification' },
	{ key: 'is_user', label: 'Is User' },
	{ key: 'actions', label: 'Action' },
];

export default function EmployeeListView({ currentPath }: { currentPath: string }) {
	const { auth } = usePage().props as unknown as { auth: Auth };

	const [open, setOpen] = useState<boolean>(false);
	const [openEmployeeDetails, setOpenEmployeeDetails] = useState<boolean>(false);
	const [enableAlert, setEnableAlert] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');
	const [employees, setEmployees] = useState<Employee[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [page, setPage] = useState({
		from: 0,
		to: 10,
		page: 1,
	});

	const [formData, setFormData] = useState({
		id: '',
		first_name: '',
		last_name: '',
		email: '',
		phone: '',
		job_title: '',
		classification: '',
		emergency_contact_name: '',
		emergency_contact_relationship: '',
		emergency_contact_phone: '',
		emp_id: '',
		dynamic_values: [],
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
	};

	const handleSubmit = () => {
		setIsSubmitting(true);

		router.post(`/directory/update/${formData.id}`, formData, {
			onSuccess: () => {
				Toast.success('Employee updated successfully');
				setOpen(!open);

				fetchUsers();
			},
			onError: errors => {
				Toast.error(Object.values(errors)[0] || 'Employee update failed');
			},
			onFinish: () => {
				setIsSubmitting(false);
			},
		});
	};

	const handleDelete = (id: string) => {
		setIsDeleting(true);
		router.delete(`/directory/employee/${id}`, {
			onSuccess: () => {
				Toast.success('Employee deleted successfully');
				setIsLoading(false);
				fetchUsers();
			},
			onError: errors => {
				Toast.error(Object.values(errors)[0] || 'Employee delete failed');
			},
			onFinish: () => {
				setIsDeleting(false);
			},
		});
	};

	const renderCell = (key: keyof Employee | 'actions' | 'name', value: any, row: Employee) => {
		if (key === 'name') {
			return `${row.first_name} ${row.last_name}`;
		}

		if (key === 'actions' && !auth.user.permissions.includes('directory.employee.read-only')) {
			return (
				<div className='flex items-center space-x-4'>
					<div
						className='cursor-pointer'
						onClick={() => {
							// @ts-ignore
							setFormData(row);
							setOpen(true);
						}}
					>
						<PencilSquareIcon className='h-5 w-5 text-gray-500' />
					</div>

					<AlertDialog open={enableAlert === row.id} onOpenChange={() => setEnableAlert(row.id)}>
						<AlertDialogTrigger asChild>
							<TrashIcon className={'h-5 w-5 cursor-pointer text-gray-500'} />
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Are you sure?</AlertDialogTitle>
								<AlertDialogDescription>
									This action cannot be undone. It will permanently remove this employee.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AppOutlineButton title='Cancel' onClick={() => setEnableAlert(null)} />
								<AppButtonSolid
									title={isDeleting ? 'Deleting...' : 'Delete Employee'}
									onClick={() => handleDelete(row.id)}
									disabled={isDeleting}
									className={isDeleting ? 'opacity-50' : ''}
								/>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>

					{!row.phone || !row.email || !row.emp_id ? (
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger asChild>
									<div>
										<TriangleAlert className='h-5 w-5 text-yellow-500' />
									</div>
								</TooltipTrigger>
								<TooltipContent
									side='bottom'
									sideOffset={8}
									align='center'
									className='-ml-8 w-max max-w-xs rounded-md border p-3 shadow-md'
								>
									<div className='text-xs font-medium text-gray-800'>Missing required details</div>
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					) : (
						<div
							className='cursor-pointer'
							onClick={() => {
								// @ts-ignore
								setFormData(row);
								setOpenEmployeeDetails(true);
							}}
						>
							<UserCog className='h-5 w-5 text-gray-500' />
						</div>
					)}
				</div>
			);
		}

		return value || '-';
	};

	if (auth.user.permissions.includes('directory.employee.none')) {
		return null;
	}

	const fetchUsers = async () => {
		setIsLoading(true);
		const response = await axios.get(
			route('employees-entries', { type: 'internal', limit: `${page.from}-${page.to}` })
		);
		if (response.data.employees) {
			setEmployees(response.data.employees);
		}
		setIsLoading(false);
	};
	useEffect(() => {
		fetchUsers();
	}, [page]);

	const filteredemployees = useMemo(() => {
		return employees.filter(employee => {
			return Object.values(employee).some(value =>
				String(value).toLowerCase().includes(searchTerm.toLowerCase())
			);
		});
	}, [searchTerm, employees]);

	return (
		<div className='mt-0'>
			<DirectorySearchFilter
				onSearch={setSearchTerm}
				directoryType={'employees'}
			/>
			<div className='inline-block min-w-full py-6 align-middle'>
				<div className='max-w-full overflow-auto capitalize'>
					<AppTable headers={TABLE_HEADERS} data={filteredemployees} renderCell={renderCell} isLoading={isLoading}  />
				</div>
			</div>

			{/* Pagination Controls */}
			<div className='flex items-center justify-between'>
				<div />
				<div className='flex items-center space-x-2'>
					<div className='text-sm font-medium'>
						<span className='text-muted-foreground'>
							Per Page {page.from}–{page.to}
						</span>
					</div>
					<Button
						variant='outline'
						size='icon'
						onClick={() => setPage({ ...page, from: page.from - 10, to: page.to - 10 })}
						disabled={page.from <= 1}
					>
						<ChevronLeft className='h-4 w-4' />
					</Button>
					<Button
						variant='outline'
						size='icon'
						onClick={() => setPage({ ...page, from: page.from + 10, to: page.to + 10 })}
						disabled={employees.length < 10}
					>
						<ChevronRight className='h-4 w-4' />
					</Button>
				</div>
			</div>

			<DrawerWrapperRight
				open={open}
				setOpen={setOpen}
				title={`Edit ${formData?.first_name} ${formData?.last_name} : ${formData?.emp_id}`}
				children={
					<div className='mt-4 max-h-[calc(100vh-200px)] overflow-y-auto pb-20'>
						<form>
							<EmployeeFormFields
								currentPath={currentPath}
								formData={formData}
								handleChange={handleChange}
							/>
						</form>

						<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
							<Button
								variant='default'
								className='flex w-full items-center justify-center gap-2 capitalize'
								onClick={handleSubmit}
								disabled={isSubmitting}
							>
								{isSubmitting && <Loader2 className='h-4 w-4 animate-spin' />}
								{isSubmitting ? 'Updating Employee...' : 'Edit Employee'}
							</Button>
						</div>
					</div>
				}
			/>
			<DrawerWrapperRight
				open={openEmployeeDetails}
				setOpen={setOpenEmployeeDetails}
				title={`Employee Details`}
				children={<EmployeeUserConvertForm id={formData?.id} setOpen={setOpenEmployeeDetails} />}
			/>
		</div>
	);
}
