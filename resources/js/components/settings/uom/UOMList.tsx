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
import { UOM_DATA } from '@/constants/uom.constants';
import UOMForm from '@/components/settings/uom/UOMForm';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';

import { router, usePage } from '@inertiajs/react';

import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';

export interface UOM {
	id: number;
	name: string;
	abbreviation?: string;
	created_at: string;
	updated_at: string;
}

const TABLE_HEADERS: { key: keyof UOM | 'actions'; label: string }[] = [
	{ key: 'name', label: 'Name' },
	{ key: 'abbreviation', label: 'Abbreviation' },
	{ key: 'actions', label: 'Action' },
];

export default function UOMList() {
	const { units } = usePage().props as unknown as { units: UOM[] };
	const [open, setOpen] = useState<number | null>(null);
	const [editUom, setEditUom] = useState<UOM | null>(null);
	const [openUOMDrawer, setOpenUOMDrawer] = React.useState(false);
	const [deleteUOM, setDeleteUOM] = useState(false);

	const handleDelete = (id: number) => {
		setOpen(id);
		setDeleteUOM(true);
		router.delete(route('settings.delete-uom', { id }), {
			onFinish: () => {
				setOpen(null);
				setDeleteUOM(false);
			},
		});
	};

	return (
		<div className='border border-gray-200'>
			<Table>
				<TableHeader className={'bg-gray-100'}>
					<TableRow className={'text-xs/6 font-bold uppercase'}>
						{TABLE_HEADERS.map(header => (
							<TableHead className={'pl-8 font-semibold text-gray-700'} key={String(header.key)}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{units.map((uom: UOM) => (
						<TableRow key={uom.id}>
							<TableCell className={'pl-8 text-gray-900'}>{uom.name}</TableCell>
							<TableCell className={'pl-8 text-gray-900'}>{uom.abbreviation}</TableCell>
							<TableCell className={'flex pl-8 text-gray-900'}>
								<div
									className='text-success mr-4 cursor-pointer font-semibold'
									onClick={() => {
										setOpenUOMDrawer(true);
										setEditUom(uom);
									}}
								>
								<PencilSquareIcon className='h-5 w-5 text-gray-500' />
								</div>
								<AlertDialog
									open={open === uom.id}
									onOpenChange={() => {
										setOpen(uom.id);
									}}
								>
									<AlertDialogTrigger asChild>
										<div className='inline-flex cursor-pointer items-center'>
											<TrashIcon className='h-5 w-5 text-gray-500' />
										</div>
									</AlertDialogTrigger>
									<AlertDialogContent>
										<AlertDialogHeader>
											<AlertDialogTitle>Are you sure?</AlertDialogTitle>
											<AlertDialogDescription>
												This action cannot be undone. This will permanently delete this uom.
											</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AppOutlineButton
												disabled={deleteUOM}
												className={` ${deleteUOM ? 'opacity-50' : ''}`}
												title='Cancel'
												onClick={() => setOpen(null)}
											/>
											<AppButtonSolid
												disabled={deleteUOM}
												className={` ${deleteUOM ? 'opacity-50' : ''}`}
												title={deleteUOM ? 'Deleting...' : 'Delete'}
												onClick={() => handleDelete(uom.id)}
											/>
										</AlertDialogFooter>
									</AlertDialogContent>
								</AlertDialog>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
			<DrawerWrapperRight
				open={openUOMDrawer}
				setOpen={setOpenUOMDrawer}
				title='Edit UOM'
				children={<UOMForm setOpen={setOpenUOMDrawer} editUom={editUom} />}
			/>
		</div>
	);
}
