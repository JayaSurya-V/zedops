import React from 'react';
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
import { PencilSquareIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/solid';
import EquipmentItemUsedWLLogForm from '@/components/A_daily-logs/equipments/EquipmentItemUsedWLLogForm';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import SelectContactsWLList from '@/components/A_daily-logs/people/SelectContactsWLList';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { Input } from '@/components/ui';
import { useDailyLogStore } from '@/stores';
import { Loader2 } from 'lucide-react';
import { TrashIcon } from '@heroicons/react/24/solid';
import { ShimmerRows } from '@/components/A_shared/Shimmer';

interface Equipment {
	id: number;
	name: string;
}

interface Operator {
	id: number;
	name: string;
	email: string;
	first_name?: string;
	last_name?: string;
}

interface EquipmentItemUsed {
	id: number;
	daily_log_id: number;
	project_id: number;
	equipment_id: number;
	cost_code: string | null;
	description: string | null;
	hours: number | null;
	notes: string | null;
	operator_ids: string | null;
	created_at: string;
	updated_at: string;
	equipments: Equipment;
	operators: Operator[];
}

interface EquipmentItemsUsedWLListProps {
	equipments: EquipmentItemUsed[];
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
	projectId?: string | number;
	dailyLogId?: string | number;
	isReadOnly: boolean;
	isLoading: boolean;
}

const TABLE_HEADERS = [
	{ key: 'equipment_name', label: 'Equipment Name' },
	{ key: 'hours', label: 'Hours' },
	{ key: 'operator_ids', label: 'Operator' },
	{ key: 'cost_code', label: 'Cost Code' },
	{ key: 'description', label: 'Description' },
	{ key: 'actions', label: 'Action' },
] as const;

export default function EquipmentItemsUsedWLList({
	equipments,
	setRefresh,
	projectId,
	dailyLogId,
	isReadOnly,
	isLoading,
}: EquipmentItemsUsedWLListProps) {
	const { operators, setOperators } = useDailyLogStore();

	React.useEffect(() => {
		// Initialize operators in store with existing data
		const initialOperators = equipments.reduce(
			(acc, equipment) => {
				if (equipment.operators && equipment.operators.length > 0) {
					acc[equipment.id] = equipment.operators;
				}
				return acc;
			},
			{} as Record<number, Operator[]>
		);
		setOperators(initialOperators);
	}, [equipments]);

	const [openOperatorDrawer, setOpenOperatorDrawer] = React.useState(false);
	const [openEquipmentItemUsedDrawer, setOpenEquipmentItemUsedDrawer] = React.useState(false);
	const [openDelete, setOpenDelete] = React.useState<number | null>(null);
	const [editingHours, setEditingHours] = React.useState<{ id: number; value: string } | null>(null);
	const [selectOperator, setSelectOperator] = React.useState<{
		id: number | null;
		operator_ids: string | number[] | null;
	} | null>(null);
	const [deletingId, setDeletingId] = React.useState<number | null>(null);
	const [savingHoursId, setSavingHoursId] = React.useState<number | null>(null);

	const handleDelete = (id: number) => {
		setDeletingId(id);
		router.delete(`/project-management/equipments/delete-used/${id}`, {
			onSuccess: () => {
				setRefresh(prev => !prev);
				Toast.success('Equipment item deleted successfully');
			},
			onError: error => {
				Toast.error('failed to delete equipment item');
			},
			onFinish: () => {
				setOpenDelete(null);
				setDeletingId(null);
			},
		});
	};

	const handleSaveHours = (id: number, hours: string) => {
		const numericHours = parseFloat(hours);
		if (isNaN(numericHours)) {
			Toast.error('Please enter a valid number');
			return;
		}

		setSavingHoursId(id);
		router.put(
			`/project-management/equipments/update-hours`,
			{
				id: id,
				hours: numericHours,
			},
			{
				onSuccess: () => {
					setRefresh(prev => !prev);
					setEditingHours(null);
					Toast.success('Hours updated successfully');
				},
				onError: () => {
					Toast.error('Failed to update hours');
				},
				onFinish: () => {
					setSavingHoursId(null);
				},
			}
		);
	};

	const displayEquipment = React.useMemo(() => {
		return equipments.map(equipment => {
			const equipmentOperators = operators[equipment.id] || [];
			return {
				...equipment,
				operators: equipmentOperators.map(operator => ({
					...operator,
					email: operator.email || '',
				})),
			};
		});
	}, [equipments, operators]);

	return (
		<div className='border-t border-gray-200'>
			<Table>
				<TableHeader className={'border-t border-gray-200 bg-gray-100'}>
					<TableRow className={'text-xs/6 font-bold uppercase'}>
						{TABLE_HEADERS.map(header => (
							<TableHead className={'pl-8 font-semibold text-gray-700'} key={header.key}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{isLoading ? (
						<ShimmerRows columnCount={TABLE_HEADERS.length} />
					) : (
						displayEquipment.length > 0 ? (
							displayEquipment.map((equipment: EquipmentItemUsed) => (
								<TableRow key={equipment.id}>
									<TableCell className={'pl-8 text-gray-900'}>
										<div className='flex items-center'>{equipment.equipments.name}</div>
								</TableCell>
								<TableCell className={'pl-5 text-gray-900'}>
									<div className='flex items-center gap-2'>
										{editingHours?.id === equipment.id ? (
											<>
												<Input
													type='number'
													className='w-20 rounded border border-gray-300 px-2 py-1'
													value={editingHours.value}
													onChange={e =>
														setEditingHours({ id: equipment.id, value: e.target.value })
													}
													step='0.5'
													min='0'
													disabled={isReadOnly || savingHoursId === equipment.id}
												/>
												<button
													onClick={() => handleSaveHours(equipment.id, editingHours.value)}
													className='text-accent'
													disabled={isReadOnly || savingHoursId === equipment.id}
												>
													{savingHoursId === equipment.id ? (
														<Loader2 className='h-4 w-4 animate-spin' />
													) : (
														<CheckIcon className='h-4 w-4' />
													)}
												</button>
												<button
													onClick={() => setEditingHours(null)}
													className='text-destructive'
													disabled={isReadOnly || savingHoursId === equipment.id}
												>
													<XMarkIcon className='h-4 w-4' />
												</button>
											</>
										) : (
											<>
												{equipment.hours || '--'}
												{!isReadOnly && (
													<button
														onClick={() =>
															setEditingHours({
																id: equipment.id,
																value: equipment.hours?.toString() || '',
															})
														}
														className='text-gray-400 hover:text-gray-500'
													>
														<PencilSquareIcon className='h-4 w-4' />
													</button>
												)}
											</>
										)}
									</div>
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									<div
										className={`flex items-center ${!isReadOnly ? 'cursor-pointer' : ''} text-gray-400`}
										onClick={() => {
											if (!isReadOnly) {
												const operatorIds = equipment.operators?.map(op => op.id) || [];
												setSelectOperator({
													id: equipment?.id,
													operator_ids: operatorIds,
												});
												setOpenOperatorDrawer(true);
											}
										}}
									>
										{equipment.operators?.length > 0 ? (
											<div className='flex items-center text-gray-800'>
												{equipment.operators
													.slice(0, 3)
													.map((operator: Operator) =>
														operator.name
															? operator.name
															: operator.first_name + ' ' + operator.last_name
													)
													.join(', ')}
												{equipment.operators.length > 3 && '...'}
												{!isReadOnly && (
													<PencilSquareIcon className='ml-2 h-4 w-4 text-gray-400' />
												)}
											</div>
										) : (
											'Choose Operator..'
										)}
									</div>
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									<div className='flex items-center'>{equipment.cost_code || '--'}</div>
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									<div className='flex items-center'>{equipment.description || '--'}</div>
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{!isReadOnly && (
										<AlertDialog
											open={openDelete === equipment.id}
											onOpenChange={() => setOpenDelete(equipment.id)}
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
														This action cannot be undone. It will permanently remove this
														equipment.
													</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AppOutlineButton
														title='Cancel'
														onClick={() => setOpenDelete(null)}
														className={deletingId === equipment.id ? 'opacity-50' : ''}
														disabled={deletingId === equipment.id}
													/>
													<AppButtonSolid
														title={deletingId === equipment.id ? 'Deleting...' : 'Delete'}
														onClick={() => handleDelete(equipment.id)}
														disabled={deletingId === equipment.id}
														className={deletingId === equipment.id ? 'opacity-50' : ''}
													/>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
									)}
								</TableCell>
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={6} className='h-24 text-center'>
								No records found.
							</TableCell>
						</TableRow>
					)
					)}
				</TableBody>
			</Table>
			{/* <DrawerWrapperRight
				open={openEquipmentItemUsedDrawer}
				setOpen={setOpenEquipmentItemUsedDrawer}
				title='Equipment Item Used Log'
				children={<EquipmentItemUsedWLLogForm />}
			/> */}

			<DrawerWrapperRight open={openOperatorDrawer} setOpen={setOpenOperatorDrawer} title='Select Operators'>
				<SelectContactsWLList
					projectId={projectId}
					dailyLogId={dailyLogId}
					setOpen={setOpenOperatorDrawer}
					equipmentUsedId={selectOperator?.id || null}
					existingUserIds={
						typeof selectOperator?.operator_ids === 'string'
							? JSON.parse(selectOperator?.operator_ids)
							: selectOperator?.operator_ids || []
					}
					type='operators'
				/>
			</DrawerWrapperRight>
		</div>
	);
}
