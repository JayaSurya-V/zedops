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
import MaterialForm from '@/components/settings/DailyLog/Materials/MaterialForm';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';

interface MaterialCategory {
	id: number;
	name: string;
}
export interface Material {
	id: number;
	name: string;
	description?: string;
	material_categories?: MaterialCategory[];
	created_at: string;
	updated_at: string;
}

const TABLE_HEADERS: { key: keyof Material | 'actions'; label: string }[] = [
	{ key: 'name', label: 'Name' },
	{ key: 'description', label: 'Description' },
	{ key: 'material_categories', label: 'Category' },
	{ key: 'actions', label: 'Action' },
];

export default function MaterialList() {
	const { materials, auth } = usePage().props as unknown as {
		materials: Material[];
		auth: {
			user: {
				permissions: string[];
			};
		};
	};
	const [open, setOpen] = useState<number | null>(null);
	const [editMaterial, setEditMaterial] = useState<Material | null>(null);
	const [openMaterialDrawer, setOpenMaterialDrawer] = React.useState(false);
	const [deleteMaterial, setDeleteMaterial] = useState(false);

	const handleDelete = (id: number) => {
		setOpen(id);
		setDeleteMaterial(true);
		router.delete(route('settings.delete-material', { id }), {
			onFinish: () => {
				setOpen(null);
				setDeleteMaterial(false);
			},
		});
	};

	return (
		<div className=''>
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
					{materials?.map((material: Material) => (
						<TableRow key={material.id}>
							<TableCell className={'pl-8 text-gray-900'}>{material.name}</TableCell>
							<TableCell className={'pl-8 text-gray-900'}>{material.description || 'N/A'}</TableCell>
							<TableCell className={'pl-8 text-gray-900'}>
								{material.material_categories
									?.map((category: MaterialCategory) => category.name)
									.join(', ') || 'N/A'}
							</TableCell>
							{!auth.user.permissions.includes('projects.dailylog.read-only') ? (
								<TableCell className={'flex pl-8 text-gray-900'}>
									<div
										className='text-success mr-4 cursor-pointer font-semibold'
										onClick={() => {
											setOpenMaterialDrawer(true);
											setEditMaterial(material);
										}}
									>
										<PencilSquareIcon className='h-5 w-5 text-gray-500' />
									</div>
									<AlertDialog
										open={open === material.id}
										onOpenChange={() => {
											setOpen(material.id);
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
													disabled={deleteMaterial}
													className={` ${deleteMaterial ? 'opacity-50' : ''}`}
													title='Cancel'
													onClick={() => setOpen(null)}
												/>
												<AppButtonSolid
													disabled={deleteMaterial}
													className={` ${deleteMaterial ? 'opacity-50' : ''}`}
													title={deleteMaterial ? 'Deleting...' : 'Delete'}
													onClick={() => handleDelete(material.id)}
												/>
											</AlertDialogFooter>
										</AlertDialogContent>
									</AlertDialog>
								</TableCell>
							) : (
								<TableCell className={'flex pl-8 text-gray-900'}>-</TableCell>
							)}
						</TableRow>
					))}
				</TableBody>
			</Table>
			<DrawerWrapperRight
				open={openMaterialDrawer}
				setOpen={setOpenMaterialDrawer}
				title='Edit Material'
				children={<MaterialForm setOpen={setOpenMaterialDrawer} editMaterial={editMaterial} />}
			/>
		</div>
	);
}
