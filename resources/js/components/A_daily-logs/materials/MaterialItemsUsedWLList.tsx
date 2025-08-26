import React, { useState } from 'react';
import AppTable from '@/components/A_shared/AppTable';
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
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import MaterialItemUsedWLLogForm from '@/components/A_daily-logs/materials/MaterialItemUsedWLLogForm';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { selectedMaterial, MaterialItemsUsed, Project, Material } from '@/interface/projectmanagement.interface';

const TABLE_HEADERS: { key: keyof MaterialItemsUsed | 'material_name' | 'actions'; label: string }[] = [
	{ key: 'material_name', label: 'Material Name' },
	{ key: 'quantity_used', label: 'Quantity' },
	{ key: 'notes', label: 'Description' },
	{ key: 'actions', label: 'Action' },
];

const MATERIAL_ITEMS = [
	{ id: 1, material_name: 'Cement', quantity: '50 KG', description: 'Received Cement at 10.30 AM' },
	{ id: 2, material_name: 'Cement', quantity: '50 KG', description: 'Received Cement at 10.30 AM' },
	{ id: 3, material_name: 'Cement', quantity: '50 KG', description: 'Received Cement at 10.30 AM' },
	{ id: 4, material_name: 'Cement', quantity: '50 KG', description: 'Received Cement at 10.30 AM' },
];

interface UsedStructureMaterial {
	id: number;
	material_name: string;
	material_id: number;
	unit: string;
	unit_id: number;
	quantity: number;
	isLoading: boolean;
}

export default function MaterialItemsUsedWLList({
	usedMaterial,
	materials,
	setRefresh,
	dailyLogId,
	project,
	isReadOnly,
	isLoading,

}: {
	usedMaterial: MaterialItemsUsed[];
	materials?: UsedStructureMaterial[];
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
	dailyLogId?: string | number | undefined;
	project?: Project;
	isReadOnly: boolean;
	isLoading: boolean;
}) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const [openMaterialItemUsedDrawer, setOpenMaterialItemUsedDrawer] = React.useState(false);
	const [openAlert, setOpenAlert] = useState<number | null>(null);
	const [editItem, setEditItem] = useState<MaterialItemsUsed | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);

	const hasNoAccess = auth.user.permissions.includes('projects.dailylog.none');

	const totalExistingQuantity = (materialName: string, unit_id: number) => {
		const existingQuantity = usedMaterial?.reduce((acc, value) => {
			if (value.material.name === materialName && value.unit.id === unit_id) {
				return acc + (value.quantity_used || 0);
			}
			return acc;
		}, 0);
		return existingQuantity;
	};

	const handleDelete = (id: number, materialId: number | undefined, existUsedQuantity: number) => {
		setIsDeleting(true);
		router.delete(
			`/project-management/materials/delete-used/${id}?material_id=${materialId}&existUsedQuantity=${existUsedQuantity}`,
			{
				onSuccess: () => {
					setRefresh(prev => !prev);
					Toast.success('Material item deleted successfully');
				},
				onError: error => {
					Toast.error('failed to delete material item');
				},
				onFinish: () => {
					setIsDeleting(false);
					setOpenAlert(null);
				},
			}
		);
	};

	const renderCell = (
		key: keyof MaterialItemsUsed | 'material_name' | 'actions',
		value: any,
		row: MaterialItemsUsed
	) => {
		if (key === 'material_name') {
			return row.material.name || '-';
		}

		if (key === 'actions') {
			return (
				<div className='flex'>
					{!isReadOnly && (
						<div
							className='mr-1 cursor-pointer'
							onClick={() => {
								setOpenMaterialItemUsedDrawer(true);
								const data = totalExistingQuantity(row?.material?.name, row?.unit?.id ?? 0);

								setEditItem({ ...row, total_quantity_used: data });
							}}
						>
							<PencilSquareIcon className='mr-3 h-5 w-5 text-gray-500' />
						</div>
					)}

					<AlertDialog open={openAlert === row.id} onOpenChange={() => setOpenAlert(row.id)}>
						<AlertDialogTrigger asChild>
							{!isReadOnly && <TrashIcon className={'h-5 w-5 cursor-pointer text-gray-500'} />}
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Are you sure?</AlertDialogTitle>
								<AlertDialogDescription>
									This action cannot be undone. It will permanently remove this material item.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AppOutlineButton
									className={isDeleting ? 'opacity-50' : ''}
									disabled={isDeleting}
									title='Cancel'
									onClick={() => setOpenAlert(null)}
								/>
								<AppButtonSolid
									className={isDeleting ? 'opacity-50' : ''}
									disabled={isDeleting}
									title={isDeleting ? 'Deleting...' : 'Delete'}
									onClick={() => {
										handleDelete(row.id, row.material_id, row.quantity_used || 0);
									}}
								/>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</div>
			);
		}

		return value || '-';
	};

	return (
		<div className='border-t border-gray-200'>
			{/*@ts-ignore*/}
			<AppTable headers={TABLE_HEADERS} data={usedMaterial} renderCell={renderCell} isLoading={isLoading} />

			<DrawerWrapperRight
				open={openMaterialItemUsedDrawer}
				setOpen={setOpenMaterialItemUsedDrawer}
				title='Material Item Used Log'
				children={
					<MaterialItemUsedWLLogForm
						project={project}
						materials={materials}
						setOpen={setOpenMaterialItemUsedDrawer}
						dailyLogId={dailyLogId}
						updateMaterialData={editItem || undefined}
						setRefresh={setRefresh}
					/>
				}
			/>
		</div>
	);
}
