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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronLeft, ChevronRight, EllipsisVertical, EyeIcon, Loader2 } from 'lucide-react';
import { ArrowUpRightIcon } from '@heroicons/react/16/solid';
import ContractorVendorFormFields from '@/components/A_people-management/directory/form/ContractorVendorFormFields';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { Toast } from '@/utils/toast';
import AppTable from '@/components/A_shared/AppTable';
import { Button } from '@/components/ui';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import axios from 'axios';
import DirectorySearchFilter from '@/components/A_people-management/directory/form/DirectorySearchFilter';

interface Vendor {
	id: string;
	name: string;
	email: string;
	phone: string;
	address: string;
	industry_type: string;
	website: string;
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

const TABLE_HEADERS: { key: keyof Vendor | 'actions'; label: string }[] = [
	{ key: 'name', label: 'Company Name' },
	{ key: 'email', label: 'Email' },
	{ key: 'phone', label: 'Phone' },
	{ key: 'address', label: 'Address' },
	{ key: 'industry_type', label: 'Industry' },
	{ key: 'website', label: 'Website' },
	{ key: 'actions', label: 'Action' },
];

export default function VendorListView({ currentPath }: { currentPath: string }) {
	const { auth } = usePage().props as unknown as { auth: Auth };
	const [open, setOpen] = useState<boolean>(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [enableAlert, setEnableAlert] = useState<string | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');
	const [isViewingEmployees, setIsViewingEmployees] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [page, setPage] = useState({
		from: 0,
		to: 10,
		page: 1,
	});
	const [vendors, setVendors] = useState<Vendor[]>([]);
	const [formData, setFormData] = useState({
		id: '',
		companyName: '',
		email: '',
		phone: '',
		address: '',
		industry: '',
		website: '',
		dynamic_values: [],
		material_category: [],
	});

	// Check permissions
	if (auth.user.permissions.includes('directory.vendor.none')) {
		return null; // Do not render anything
	}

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
			`/directory/update-vendor/${formData.id}`,
			{
				...formData,
				type: 'vendor',
			},
			{
				onSuccess: () => {
					Toast.success('Vendor updated successfully');
					setOpen(!open);
					fetchContractor();
				},
				onError: errors => {
					Toast.error(Object.values(errors)[0] || 'Vendor update failed');
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			}
		);
	};

	const handleViewEmployees = (id: string) => {
		setIsViewingEmployees(id);
		router.get(
			`/people-management/directory-list/vendor/${id}/employees`,
			{},
			{
				onFinish: () => {
					setIsViewingEmployees(null);
				},
			}
		);
	};

	const handleDelete = (id: string) => {
		setIsDeleting(true);
		router.delete(`/directory/force-delete-entity/${id}?type=vendor`, {
			onSuccess: () => {
				Toast.success('Vendor deleted successfully');
				fetchContractor();
			},
			onError: errors => {
				Toast.error(Object.values(errors)[0] || 'Vendor delete failed');
			},
			onFinish: () => {
				setIsDeleting(false);
			},
		});
	};

	const renderCell = (key: keyof Vendor | 'actions', value: any, row: Vendor) => {
		if (key === 'name') {
			// return (
			// 	<div
			// 		className='flex cursor-pointer hover:text-emerald-800'
			// 		onClick={() => (isViewingEmployees ? null : handleViewEmployees(row.id))}
			// 	>
			// 		{row.name}
			// 	</div>
			// );
		}

		if (
			key === 'actions' &&
			!auth.user.permissions.includes('directory.vendor.read-only') &&
			!auth.user.permissions.includes('directory.read-only')
		) {
			return (
				<div className='flex gap-2'>
					<div
						className='inline-flex cursor-pointer items-center'
						onClick={() => {
							// @ts-ignore
							setFormData(row);
							setOpen(true);
						}}
					>
						<PencilSquareIcon className='h-5 w-5 text-gray-500' />
					</div>
					{/* <div
						className={`inline-flex cursor-pointer items-center${isViewingEmployees ? 'opacity-50' : ''}`}
						onClick={() => {
							handleViewEmployees(row.id);
							setIsViewingEmployees(row.id);
						}}
					>
						{isViewingEmployees === row.id ? (
							<Loader2 className='h-5 w-5 animate-spin text-gray-500' />
						) : (
							<EyeIcon className='h-5 w-5 text-gray-500' />
						)}
					</div> */}

					<AlertDialog open={enableAlert === row.id} onOpenChange={() => setEnableAlert(row.id)}>
						<AlertDialogTrigger asChild>
							<div className='inline-flex cursor-pointer items-center'>
								<TrashIcon className='h-5 w-5 text-gray-500' />
							</div>
						</AlertDialogTrigger>

						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Are you sure?</AlertDialogTitle>
								<AlertDialogDescription>
									This action cannot be undone. It will permanently remove this contractor.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AppOutlineButton title='Cancel' onClick={() => setEnableAlert(null)} />
								<AppButtonSolid
									title={isDeleting ? 'Deleting...' : 'Delete Vendor'}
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

	const fetchContractor = async () => {
		setIsLoading(true);
		const response = await axios.get(route('entity-entries', { type: 'vendor', limit: `${page.from}-${page.to}` }));
		if (response.data.entities) {
			setVendors(response.data.entities);
		}
		setIsLoading(false);
	};
	useEffect(() => {
		fetchContractor();
	}, [page]);


	const filteredVendor = useMemo(() => {
		return vendors.filter(vendor => {
			return Object.values(vendor).some(value =>
				String(value).toLowerCase().includes(searchTerm.toLowerCase())
			);
		});
	}, [searchTerm, vendors]);


	return (
		<div className='mt-0'>
			<DirectorySearchFilter
				onSearch={setSearchTerm}
				directoryType={'vendors'}
			/>
			<div className='py-6 align-middle'>
				<div className='max-w-full overflow-auto'>
					<AppTable headers={TABLE_HEADERS} data={filteredVendor} renderCell={renderCell} isLoading={isLoading} />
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
						disabled={vendors.length < 10}
					>
						<ChevronRight className='h-4 w-4' />
					</Button>
				</div>
			</div>
			<DrawerWrapperRight
				open={open}
				setOpen={setOpen}
				title='Edit Vendor'
				children={
					<div className='mt-4 max-h-[calc(100vh-200px)] overflow-auto'>
						<form>
							<ContractorVendorFormFields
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
								{isSubmitting ? 'Updating...' : 'Edit Vendor'}
							</Button>
						</div>
					</div>
				}
			/>
		</div>
	);
}
