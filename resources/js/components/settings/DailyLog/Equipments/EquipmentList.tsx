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
import { router, usePage } from '@inertiajs/react';
import EquipmentForm from '@/components/settings/DailyLog/Equipments/EquipmentForm';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';

export interface Equipment {
	id: number;
	name: string;
	description?: string;
	created_at: string;
	updated_at: string;
}

const TABLE_HEADERS: { key: keyof Equipment | 'actions'; label: string }[] = [
	{ key: 'name', label: 'Name' },
	{ key: 'description', label: 'Description' },
	{ key: 'actions', label: 'Action' },
];

export default function EquipmentList() {
	const { equipments } = usePage().props as unknown as { equipments: Equipment[] };
	const [open, setOpen] = useState<number | null>(null);
	const [editEquipment, setEditEquipment] = useState<Equipment | null>(null);
	const [openEquipmentDrawer, setOpenEquipmentDrawer] = React.useState(false);
	const [deleteEquipment, setDeleteEquipment] = useState(false);

	const handleDelete = (id: number) => {
		setOpen(id);
		setDeleteEquipment(true);
		router.delete(route('settings.delete-equipment', { id }), {
			onFinish: () => {
				setOpen(null);
				setDeleteEquipment(false);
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
					{equipments?.map((equipment: Equipment) => (
						<TableRow key={equipment.id}>
							<TableCell className={'pl-8 text-gray-900'}>{equipment.name}</TableCell>
							<TableCell className={'pl-8 text-gray-900'}>{equipment.description || 'N/A'}</TableCell>
							<TableCell className={'flex pl-8 text-gray-900'}>
								<div
									className='text-success mr-4 cursor-pointer font-semibold'
									onClick={() => {
										setOpenEquipmentDrawer(true);
										setEditEquipment(equipment);
									}}
								>
									<PencilSquareIcon className='h-5 w-5 text-gray-500' />
								</div>
								<AlertDialog
									open={open === equipment.id}
									onOpenChange={() => {
										setOpen(equipment.id);
									}}
								>
									<AlertDialogTrigger asChild>
										<TrashIcon className={'h-5 w-5 cursor-pointer text-gray-500'} />
									</AlertDialogTrigger>
									<AlertDialogContent>
										<AlertDialogHeader>
											<AlertDialogTitle>Are you sure?</AlertDialogTitle>
											<AlertDialogDescription>
												This action cannot be undone. This will permanently delete this
												material.
											</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AppOutlineButton
												disabled={deleteEquipment}
												className={` ${deleteEquipment ? 'opacity-50' : ''}`}
												title='Cancel'
												onClick={() => setOpen(null)}
											/>
											<AppButtonSolid
												disabled={deleteEquipment}
												className={` ${deleteEquipment ? 'opacity-50' : ''}`}
												title={deleteEquipment ? 'Deleting...' : 'Delete'}
												onClick={() => handleDelete(equipment.id)}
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
				open={openEquipmentDrawer}
				setOpen={setOpenEquipmentDrawer}
				title='Edit Equipment'
				children={<EquipmentForm setOpen={setOpenEquipmentDrawer} editEquipment={editEquipment} />}
			/>
		</div>
	);
}
