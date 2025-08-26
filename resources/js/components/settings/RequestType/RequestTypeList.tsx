import React, { useState } from 'react';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import SelectProjectList from '@/components/A_daily-logs/people/SelectProjectList';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import { router, usePage } from '@inertiajs/react';
import Pagination from '@/components/A_shared/Pagination';
import { Toast } from '@/utils/toast';

export interface RequestType {
	id: number;
	name: string;
	number_prefix?: string;
	request_id?: string;
	projects?: string;
	request_type?: string;
	username?: string;
	created_at: string;
	updated_at: string;
}

const TABLE_HEADERS: { key: keyof RequestType | 'actions'; label: string }[] = [
	{ key: 'id', label: 'S/No' },
	{ key: 'request_id', label: 'Request ID' },
	{ key: 'name', label: 'Name' },
	{ key: 'number_prefix', label: 'Number Prefix' },
	{ key: 'request_type', label: 'Category' },
	{ key: 'projects', label: 'Projects' },
	{ key: 'updated_at', label: 'Modified At' },
	{ key: 'username', label: 'Modified By' },
	{ key: 'actions', label: 'Action' },
];

export default function RequestTypeList() {
	const { requestTypes, projectCount, auth } = usePage().props as unknown as {
		requestTypes: { data: RequestType[] };
		auth: { user: { permissions: string[] } };
		projectCount: number;
	};

	const permissions = auth?.user?.permissions || [];
	const isReadOnly = permissions.includes('request_type_template.read-only');
	const hasNoAccess = permissions.includes('request_type_template.none');

	const [open, setOpen] = useState(false);
	const [openProjectDrawer, setOpenProjectDrawer] = useState(false);
	const [selectedTemplateId, setSelectedTemplateId] = useState<any>(undefined);
	const [selectToDelete, setSelectToDelete] = useState<number | null>(null);

	const handleDelete = () => {
		if (!selectToDelete) return;
		router.delete(route('settings.delete-request-type', { id: selectToDelete }), {
			onFinish: () => {
				setSelectToDelete(null);
				setOpen(false);
				Toast.success('Request type deleted successfully');
			},
			onError: () => {
				Toast.error('Failed to delete request type');
			},
		});
	};

	if (hasNoAccess) return null;

	return (
		<div className='border border-gray-200'>
			<Table>
				<TableHeader className='bg-gray-100'>
					<TableRow className='text-xs/6 font-bold uppercase'>
						{TABLE_HEADERS.map(header => (
							<TableHead key={String(header.key)} className='pl-8 font-semibold text-gray-700'>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>

				<TableBody>
					{requestTypes.data.map((requestType: any, index: number) => (
						<TableRow key={requestType.id}>
							<TableCell className='pl-8 text-gray-900'>{index + 1}</TableCell>
							<TableCell className='pl-8 text-gray-900'>{requestType.request_id}</TableCell>
							<TableCell className='pl-8 text-gray-900'>{requestType.name}</TableCell>
							<TableCell className='pl-8 text-gray-900'>{requestType.number_prefix}</TableCell>
							<TableCell className='pl-8 text-gray-900'>{requestType.request_type}</TableCell>
							<TableCell
								className={`pl-8 text-gray-900 ${!isReadOnly ? 'cursor-pointer hover:underline' : 'text-gray-500'}`}
								onClick={() => {
									if (!isReadOnly) {
										setSelectedTemplateId(requestType);
										setOpenProjectDrawer(true);
									}
								}}
							>
								{requestType?.projects_assigned} of {projectCount}
							</TableCell>

							<TableCell className='pl-8 text-gray-900'>{requestType.updated_at}</TableCell>
							<TableCell className='pl-8 text-gray-900'>{requestType.updated_by}</TableCell>

							<TableCell className='flex space-x-8 pl-8 text-gray-900'>
								{/* Show Edit only if NOT read-only */}
								{!isReadOnly && (
									<div
										className='text-success flex cursor-pointer items-center space-x-2 font-semibold'
										onClick={() => {
											router.visit(route('settings.add-field-sets', requestType.request_id));
										}}
									>
										<PencilSquareIcon className='h-5 w-5 text-gray-500' />
									</div>
								)}

								{/* Show Delete only if NOT read-only */}
								{!isReadOnly && (
									<AlertDialog open={requestType.id === open}>
										<AlertDialogTrigger asChild>
											<div
												className='text-danger flex cursor-pointer items-center space-x-2 font-semibold'
												onClick={() => {
													setOpen(requestType.id);
													setSelectToDelete(requestType.id);
												}}
											>
												<TrashIcon className='h-5 w-5 text-gray-500' />
											</div>
										</AlertDialogTrigger>
										<AlertDialogContent>
											<AlertDialogHeader>
												<AlertDialogTitle>Are you sure?</AlertDialogTitle>
												<AlertDialogDescription>
													This action cannot be undone. This will permanently delete this
													request type.
												</AlertDialogDescription>
											</AlertDialogHeader>
											<AlertDialogFooter>
												<AppOutlineButton title='Cancel' onClick={() => setOpen(false)} />
												<AppButtonSolid title='Delete' onClick={handleDelete} />
											</AlertDialogFooter>
										</AlertDialogContent>
									</AlertDialog>
								)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
			<Pagination baseUrl='/settings/request-type' totalItems={requestTypes.data.length} />

			<DrawerWrapperRight open={openProjectDrawer} setOpen={setOpenProjectDrawer} title='Select Project'>
				<SelectProjectList
					existingProjectIds={selectedTemplateId?.project_lists}
					selectedTemplateId={selectedTemplateId?.id}
					type='material_request_template'
					setOpen={setOpenProjectDrawer}
				/>
			</DrawerWrapperRight>
		</div>
	);
}
