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
import CustomerFormFields from '@/components/A_people-management/directory/form/CustomerFormFields';
import { Toast } from '@/utils/toast';
import AppTable from '@/components/A_shared/AppTable';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import DirectoryBulkUploadForm from '@/components/A_people-management/directory/form/DirectoryBulkUploadForm';
import { Button } from '@/components/ui';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import axios from 'axios';
import DirectorySearchFilter from '@/components/A_people-management/directory/form/DirectorySearchFilter';

interface Customer {
	id: string;
	name: string;
	email: string;
	phone: string;
	address_line1: string;
	address_line2?: string;
	city: string;
	state: string;
	postal_code: string;
	country: string;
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

const TABLE_HEADER: { key: keyof Customer | 'actions'; label: string }[] = [
	{ key: 'name', label: 'Name' },
	{ key: 'email', label: 'Email' },
	{ key: 'phone', label: 'Phone' },
	{ key: 'address_line1', label: 'Address' },
	{ key: 'actions', label: 'Action' },
];

export default function CustomerListView({ currentPath }: { currentPath: string }) {
	const { auth } = usePage().props as unknown as { auth: Auth };
	const [open, setOpen] = useState<boolean>(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');
	const [enableAlert, setEnableAlert] = useState<string | null>(null);
	const [page, setPage] = useState({
		from: 0,
		to: 10,
		page: 1,
	});
	const [customers, setCustomers] = useState<Customer[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [formData, setFormData] = useState({
		id: '',
		name: '',
		email: '',
		phone: '',
		addressLine1: '',
		addressLine2: '',
		city: '',
		state: '',
		postalCode: '',
		country: '',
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
		router.post(
			`/directory/update-customer/${formData.id}`,
			{
				...formData,
				type: 'customer',
			},
			{
				onSuccess: () => {
					Toast.success('Client updated successfully');
					setOpen(!open);
					fetchCustomer();
				},
				onError: errors => {
					Toast.error(Object.values(errors)[0] || 'Client update failed');
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			}
		);
	};

	const handleDelete = (id: string) => {
		setIsDeleting(true);
		router.delete(route('directoryArchiveCustomer', id), {
			onSuccess: () => {
				Toast.success('Client deleted successfully');
				fetchCustomer();
			},
			onError: errors => {
				console.log(errors);
				Toast.error('Client delete failed');
			},
			onFinish: () => {
				setIsDeleting(false);
				setEnableAlert(null);
			},
		});
	};
	const renderCell = (key: keyof Customer | 'actions', value: any, row: Customer) => {
		if (key === 'address_line1') {
			const addressParts = [
				row.address_line1,
				row.address_line2,
				row.city,
				row.state,
				row.country,
				row.postal_code,
			].filter(Boolean); // removes null, undefined, empty string

			return addressParts.join(', ') || '-';
		}

		if (
			key === 'actions' &&
			!auth.user.permissions.includes('directory.read-only') &&
			!auth.user.permissions.includes('directory.customer.read-only')
		) {
			return (
				<div className='flex'>
					{/* Edit Button */}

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
									This action cannot be undone. It will permanently remove this client.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AppOutlineButton title='Cancel' onClick={() => setEnableAlert(null)} />
								<AppButtonSolid
									title={isDeleting ? 'Deleting...' : 'Delete Client'}
									onClick={() => handleDelete(row.id)}
									disabled={isDeleting}
									className={isDeleting ? 'opacity-50' : ''}
								/>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</div>
			);
		}

		return value || '-';
	};
	if (auth.user.permissions.includes('directory.customer.none')) {
		return null; // Render nothing if no access
	}

	const fetchCustomer = async () => {
		setIsLoading(true);
		const response = await axios.get(
			route('customers-entries', { type: 'customer', limit: `${page.from}-${page.to}` })
		);
		if (response.data.users) {
			setCustomers(response.data.users);
		}
		setIsLoading(false);
	};
	useEffect(() => {
		fetchCustomer();
	}, [page]);


	const filteredCustomer = useMemo(() => {
		return customers.filter(customer => {
			return Object.values(customer).some(value =>
				String(value).toLowerCase().includes(searchTerm.toLowerCase())
			);
		});
	}, [searchTerm, customers]);

	return (
		<div className='mt-0'>
			<DirectorySearchFilter
				onSearch={setSearchTerm}
				directoryType={'clients'}
			/>
			<div className='inline-block min-w-full py-6 align-middle'>
				<div className='max-w-full overflow-auto'>
					<AppTable headers={TABLE_HEADER} data={filteredCustomer} renderCell={renderCell} isLoading={isLoading} />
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
						disabled={customers.length < 10}
					>
						<ChevronRight className='h-4 w-4' />
					</Button>
				</div>
			</div>

			<DrawerWrapperRight
				open={open}
				setOpen={setOpen}
				title='Edit Client'
				children={
					<div className='mt-4 max-h-[calc(100vh-200px)] overflow-auto'>
						<form>
							<CustomerFormFields
								formData={formData}
								handleChange={handleChange}
								currentPath={currentPath}
							/>
						</form>

						<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
							<Button
								variant='default'
								className='w-full capitalize'
								onClick={handleSubmit}
								disabled={isSubmitting}
							>
								{isSubmitting && <Loader2 className='h-4 w-4 animate-spin' />}
								{isSubmitting ? 'Updating...' : 'Edit Client'}
							</Button>
						</div>
					</div>
				}
			/>
		</div>
	);
}
