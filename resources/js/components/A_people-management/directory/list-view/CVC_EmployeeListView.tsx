import React, { useEffect, useState } from 'react';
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
import EmployeeFormFields from '@/components/A_people-management/directory/form/EmployeeFormFields';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { Toast } from '@/utils/toast';
import AppTable from '@/components/A_shared/AppTable';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import EmployeeUserConvertForm from '@/components/A_people-management/directory/form/EmployeeUserConvertForm';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui';
import axios from 'axios';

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

const TABLE_HEADERS: { key: keyof Employee | 'actions'; label: string }[] = [
	{ key: 'emp_id', label: 'ID' },
	{ key: 'first_name', label: 'First Name' },
	{ key: 'last_name', label: 'Last Name' },
	{ key: 'email', label: 'Email' },
	{ key: 'phone', label: 'Phone' },
	{ key: 'type', label: 'Type' },
	{ key: 'job_title', label: 'Job Title' },
	{ key: 'classification', label: 'Classification' },
	{ key: 'is_user', label: 'Is User' },
	{ key: 'actions', label: 'Action' },
];

export default function CVC_EmployeeListView({
	companyId,
	currentPath,
	refresh,
}: {
	companyId: number;
	currentPath: string;
	refresh?: boolean;
}) {
	const [open, setOpen] = useState<boolean>(false);
	const [id, setId] = useState<string | number>('');
	const [openEmployeeDetails, setOpenEmployeeDetails] = useState<boolean>(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [employees, setEmployees] = useState<Employee[]>([]);
	const [enableAlert, setEnableAlert] = useState<string | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [page, setPage] = useState({
		from: 0,
		to: 10,
		page: 1,
	});

	const [formData, setFormData] = useState({
		id: '',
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
			},
			onError: errors => {
				Toast.error(Object.values(errors)[0] || 'Employee update failed');
			},
			onFinish: () => {
				setIsSubmitting(false);
				handleViewEmployees();
			},
		});
	};

	const handleDelete = (id: string) => {
		setIsDeleting(true);
		router.delete(`/directory/employee/${id}`, {
			onSuccess: () => {
				Toast.success('Employee deleted successfully');
			},
			onError: errors => {
				Toast.error(Object.values(errors)[0] || 'Employee delete failed');
			},
			onFinish: () => {
				setIsDeleting(false);
				handleViewEmployees();
			},
		});
	};

	const handleViewEmployees = async () => {
		try {
			const response = await axios.get(
				route('directory-entity-employees-lists', {
					companyId: companyId,
					limit: `${page.from}-${page.to}`,
					type: currentPath,
				})
			);
			if (response?.data?.employees) {
				setEmployees(response?.data?.employees);
			}
		} catch (error) {
			console.error(error);
		}
	};

	useEffect(() => {
		handleViewEmployees();
	}, [companyId, page, refresh]);

	const renderCell = (key: keyof Employee | 'actions' | 'name', value: any, row: Employee) => {
		if (key === 'actions') {
			return (
				<div className='flex'>
					<div
						className='cursor-pointer'
						onClick={() => {
							// @ts-ignore
							setFormData(row);
							setOpen(true);
						}}
					>
						<PencilSquareIcon className='mr-3 h-5 w-5 text-gray-500' />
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
								<AppOutlineButton
									title='Cancel'
									onClick={() => setEnableAlert(null)}
									disabled={isDeleting}
									className={isDeleting ? 'opacity-50' : ''}
								/>
								<AppButtonSolid
									title={isDeleting ? 'Deleting...' : 'Delete Employee'}
									onClick={() => handleDelete(row.id)}
									disabled={isDeleting}
									className={isDeleting ? 'opacity-50' : ''}
								/>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>

					<div
						className='cursor-pointer'
						onClick={() => {
							// @ts-ignore
							setFormData(row);
							setId(row?.id);
							setOpenEmployeeDetails(true);
						}}
					>
						<ChevronRight className='h-5 w-5 text-gray-500' />
					</div>
				</div>
			);
		}

		return value || '-';
	};

	return (
		<div className='mt-2'>
			<div className='inline-block min-w-full py-2 align-middle'>
				<div className='max-w-full overflow-auto'>
					<AppTable headers={TABLE_HEADERS} data={employees} renderCell={renderCell} />
				</div>
			</div>
			{/* Pagination Controls */}
			<div className='flex items-center justify-between px-2 py-2'>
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
				title='Edit Employee'
				children={
					<div className='mt-4 overflow-y-auto pb-20'>
						<form>
							<EmployeeFormFields
								currentPath='employees'
								formData={formData}
								handleChange={handleChange}
							/>
						</form>

						<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
							<Button
								variant='default'
								className={'w-full capitalize' + (isSubmitting ? ' opacity-50' : '')}
								onClick={handleSubmit}
								disabled={isSubmitting}
							>
								{isSubmitting ? 'Updating...' : 'Edit Employee'}
							</Button>
						</div>
					</div>
				}
			/>

			<DrawerWrapperRight
				open={openEmployeeDetails}
				setOpen={setOpenEmployeeDetails}
				title={`Employee Details`}
				children={<EmployeeUserConvertForm id={id} setOpen={setOpenEmployeeDetails} />}
			/>
		</div>
	);
}
