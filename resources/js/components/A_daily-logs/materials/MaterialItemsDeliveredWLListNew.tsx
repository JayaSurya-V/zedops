import React, { useEffect, useState } from 'react';
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { PencilSquareIcon, TrashIcon, UserIcon } from '@heroicons/react/24/solid';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import AppTimePicker from '@/components/A_shared/AppTimePicker';
import { DailyLog, DeliveredMaterial, Project, Unit } from '@/interface/projectmanagement.interface';
import { Building2, Check, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { calculateElapsedTime } from '@/helper/common';
import { Button } from '@/components/ui';
import MaterialItemDeliveryWLLogFormNew from '@/components/A_daily-logs/materials/MaterialItemDeliveryWLLogFormNew';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { ShimmerRows } from '@/components/A_shared/Shimmer';

const UOM = [
	{ id: 1, key: 'kg', value: 'KG' },
	{ id: 2, key: 'mt', value: 'Meters' },
	{ id: 3, key: 'lg', value: 'Length' },
];

interface MaterialItemsDeliveredWLListProps {
	deliveredMaterial: DeliveredMaterial[];
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
	isReadOnly: boolean;
	units: Unit[];
	materials: any;
	isLoading: boolean;
}

export default function MaterialItemsDeliveredWLListNew({
	deliveredMaterial,
	setRefresh,
	isReadOnly,
	units,
	materials,
	isLoading,
}: MaterialItemsDeliveredWLListProps) {
	const { project, dailyLogDetails, auth } = usePage().props as unknown as {
		project: Project;
		dailyLogDetails?: DailyLog;
		auth: {
			user: {
				permissions: string[];
			};
		};
	};
	const [isAlertOpen, setIsAlertOpen] = useState<number | null>(null);
	const [deletingId, setDeletingId] = useState<number | null>(null);
	const [openMaterialItemDeliveredDrawer, setOpenMaterialItemDeliveredDrawer] = useState(false);

	const [selectEdit, setSelectEdit] = useState<any>(null);

	const handleDelete = (id: number) => {
		setDeletingId(id);
		router.delete(`/project-management/materials/delete-delivered/${id}`, {
			onSuccess: () => {
				Toast.success('Material delivered deleted successfully');
				setRefresh(prev => !prev);
			},
			onError: () => {
				Toast.error('Failed to delete delivered material');
			},
			onFinish: () => {
				setIsAlertOpen(null);
				setDeletingId(null);
			},
		});
	};

	return (
		<div className='space-y-4 border-t'>
			<Table className='table-fixed'>
				<TableHeader className={'border-t border-gray-200 bg-gray-100'}>
					<TableRow className={'text-xs/6 font-bold uppercase text-gray-900 shadow'}>
						<TableHead className={'pl-8 font-semibold text-gray-700'}>Material Name</TableHead>
						<TableHead className={'pl-8 font-semibold text-gray-700'}>UOM</TableHead>
						<TableHead className={'pl-8 font-semibold text-gray-700'}>Quantity</TableHead>
						<TableHead className={'pl-8 font-semibold text-gray-700'}>Delivery Time</TableHead>
						<TableHead className={'pl-8 font-semibold text-gray-700'}>Delivered By</TableHead>
						<TableHead className={'pl-8 font-semibold text-gray-700'}>Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
				{isLoading ? (
					<ShimmerRows columnCount={6} />
				) : deliveredMaterial.length > 0 ? (
					deliveredMaterial.map(log => (
						<React.Fragment key={log.id}>
							{/* Notes Row */}
							<TableRow className='cursor-pointer'>
									<TableCell className={'pl-8 text-gray-900'} colSpan={5}>
										<strong className='text-xs uppercase'>Notes:</strong>&nbsp;&nbsp;{log.notes}
									</TableCell>
									<TableCell className={'pl-8 text-gray-900'}>
										<div className='flex space-x-4 text-xs'>
											{!auth.user.permissions.includes('projects.dailylog.read-only') ? (
												<PencilSquareIcon
													className={'h-5 w-5 cursor-pointer text-gray-500'}
													onClick={() => {
														setSelectEdit(log);
														setOpenMaterialItemDeliveredDrawer(true);
													}}
												/>
											) : (
												<div className='px-4'>-</div>
											)}
											<AlertDialog
												open={isAlertOpen === log.id}
												onOpenChange={() => setIsAlertOpen(log.id)}
											>
												<AlertDialogTrigger asChild>
													{!isReadOnly && (
														<TrashIcon className={'h-5 w-5 cursor-pointer text-gray-500'} />
													)}
												</AlertDialogTrigger>
												<AlertDialogContent>
													<AlertDialogHeader>
														<AlertDialogTitle>Are you sure?</AlertDialogTitle>
														<AlertDialogDescription>
															This action cannot be undone. It will permanently remove
															this material item.
														</AlertDialogDescription>
													</AlertDialogHeader>
													<AlertDialogFooter>
														<AppOutlineButton
															className={deletingId === log.id ? 'opacity-50' : ''}
															disabled={deletingId === log.id}
															title='Cancel'
															onClick={() => setIsAlertOpen(null)}
														/>
														<AppButtonSolid
															className={deletingId === log.id ? 'opacity-50' : ''}
															disabled={deletingId === log.id}
															title={deletingId === log.id ? 'Deleting...' : 'Delete'}
															onClick={() => {
																handleDelete(log.id);
															}}
														/>
													</AlertDialogFooter>
												</AlertDialogContent>
											</AlertDialog>
										</div>
									</TableCell>
								</TableRow>

								{/* Items */}
								{log?.delivered_material_item?.map(item => (
									<TableRow className='cursor-pointer' key={item.id}>
										<TableCell className={'pl-8 text-gray-900'}>{item.material?.name}</TableCell>
										<TableCell className={'pl-8 text-gray-900'}>
											{item.unit?.abbreviation}
										</TableCell>
										<TableCell className={'pl-8 text-gray-900'}>{item.quantity}</TableCell>
										<TableCell className={'pl-8 text-gray-900'}>{log.time}</TableCell>
										<TableCell className={'pl-8 text-gray-900'}>{log.delivered_by}</TableCell>
										<TableCell className={'pl-8 text-gray-900'}>
											{/* Optional item-level actions */}
										</TableCell>
									</TableRow>
								))}
							</React.Fragment>
						))
					) : (
						<TableRow>
							<TableCell colSpan={6} className='h-24 text-center'>
								No record found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>

			<DrawerWrapperRight
				open={openMaterialItemDeliveredDrawer}
				setOpen={setOpenMaterialItemDeliveredDrawer}
				title='Add Material Item Delivered Log'
			>
				<>
					<MaterialItemDeliveryWLLogFormNew
						setMaterials={() => {}}
						selectedData={selectEdit}
						materials={materials}
						project={project}
						setRefresh={setRefresh}
						setOpen={setOpenMaterialItemDeliveredDrawer}
						dailyLogId={dailyLogDetails?.id}
					/>
				</>
			</DrawerWrapperRight>
		</div>
	);
}
