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
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import AppTimePicker from '@/components/A_shared/AppTimePicker';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { EquipmentDelivered } from '@/interface/projectmanagement.interface';
import { Check, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';

interface EquipmentItemsDeliveredWLListProps {
	equipments: EquipmentDelivered[];
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
	isReadOnly: boolean;
}

export default function EquipmentItemsDeliveredWLList({
	equipments,
	setRefresh,
	isReadOnly,
}: EquipmentItemsDeliveredWLListProps) {
	const [expandedItems, setExpandedItems] = useState<{ [key: number]: boolean }>({});
	const [isAlertOpen, setIsAlertOpen] = useState<number | null>(null);
	const [editingData, setEditingData] = useState<{ [key: number]: EquipmentDelivered }>(
		equipments.reduce((acc, item) => ({ ...acc, [item.id]: { ...item } }), {})
	);
	const [originalData, setOriginalData] = useState<{ [key: number]: EquipmentDelivered }>(
		equipments.reduce((acc, item) => ({ ...acc, [item.id]: { ...item } }), {})
	);
	const [savingId, setSavingId] = useState<number | null>(null);
	const [deletingId, setDeletingId] = useState<number | null>(null);

	const setCurrentTime = (time: string, id: number) => {
		handleInputChange(id, 'time', time);
	};

	const toggleAccordion = (id: number) => {
		setExpandedItems(prev => ({
			...prev,
			[id]: !prev[id],
		}));
	};

	const handleTimeChange = (value: string, type: string, subType: 'hour' | 'minutes' | 'meridian', id: number) => {
		setEditingData((prevData: any) => {
			const prevTimeParts = prevData[id]?.time?.split(/[: ]/) || ['00', '00', 'AM'];
			const updatedTime = {
				hour: subType === 'hour' ? value : prevTimeParts[0],
				minutes: subType === 'minutes' ? value : prevTimeParts[1],
				meridian: subType === 'meridian' ? value : prevTimeParts[2],
			};

			return {
				...prevData,
				[id]: {
					...prevData[id],
					time: `${updatedTime.hour}:${updatedTime.minutes} ${updatedTime.meridian}`,
				},
			};
		});
	};

	const hasChanges = (id: number): boolean => {
		const original = originalData[id];
		const edited = editingData[id];
		if (!original || !edited) return false;

		return (
			original.delivered_by !== edited.delivered_by ||
			original.time !== edited.time ||
			original.notes !== edited.notes ||
			original.return_status !== edited.return_status ||
			original.ownership_status != edited.ownership_status
		);
	};

	const handleInputChange = (id: number, field: string, value: string | null) => {
		setEditingData(prev => ({
			...prev,
			[id]: {
				...prev[id],
				[field]: value,
			},
		}));
	};

	const handleSave = (id: number) => {
		setSavingId(id);
		const { equipments, ...dataToSend } = editingData[id];
		router.put('/project-management/equipments/update-delivered', dataToSend, {
			preserveScroll: true,
			preserveState: true,
			onSuccess: () => {
				setEditingData(prev => ({
					...prev,
					[id]: { ...editingData[id] },
				}));
				setOriginalData(prev => ({
					...prev,
					[id]: { ...editingData[id] },
				}));
				setRefresh(prev => !prev);
				Toast.success('Equipment delivered updated successfully');
			},
			onError: () => {
				Toast.error('Failed to update delivered equipment');
			},
			onFinish: () => {
				setSavingId(null);
			},
		});
	};

	const handleDelete = (id: number) => {
		setDeletingId(id);
		router.delete(`/project-management/equipments/delete-delivered/${id}`, {
			onSuccess: () => {
				Toast.success('Equipment delivered deleted successfully');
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

	useEffect(() => {
		const newData = equipments.reduce((acc, item) => ({ ...acc, [item.id]: { ...item } }), {});
		setEditingData(newData);
		setOriginalData(newData);
	}, [equipments]);

	return (
		<div className='space-y-4'>
			{equipments.length > 0 ? (
				equipments?.map((equipment: EquipmentDelivered) => (
					<div className='border-t border-gray-200'>
						<div className='mx-5 my-4 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
							<>
								<div
									className='flex items-center border-b bg-gray-100 px-6 py-2'
									onClick={() => toggleAccordion(equipment.id)}
								>
									<PencilSquareIcon className='h-5 w-5 text-gray-500' />
									<span className='ml-2 flex-1 text-sm font-bold text-gray-900'>
										{equipment.equipments.name}
									</span>
									{expandedItems[equipment.id] ? (
										<ChevronUp className='mr-2 h-5 w-5 text-gray-500' />
									) : (
										<ChevronDown className='mr-2 h-5 w-5 text-gray-500' />
									)}

									{!isReadOnly && (
										<>
											<AlertDialog
												open={isAlertOpen === equipment.id}
												onOpenChange={() => setIsAlertOpen(equipment.id)}
											>
												<AlertDialogTrigger asChild>
													<TrashIcon className={'h-5 w-5 cursor-pointer text-gray-500'} />
												</AlertDialogTrigger>
												<AlertDialogContent>
													<AlertDialogHeader>
														<AlertDialogTitle>Are you sure?</AlertDialogTitle>
														<AlertDialogDescription>
															This action cannot be undone. It will permanently remove
															this employee.
														</AlertDialogDescription>
													</AlertDialogHeader>
													<AlertDialogFooter>
														<AppOutlineButton
															title='Cancel'
															onClick={() => setIsAlertOpen(null)}
															disabled={deletingId === equipment.id}
														/>
														<AppButtonSolid
															onClick={() => handleDelete(equipment.id)}
															disabled={deletingId === equipment.id}
														>
															{deletingId === equipment.id && (
																<Loader2 className='mr-2 h-4 w-4 animate-spin' />
															)}
															{deletingId === equipment.id ? 'Deleting...' : 'Delete'}
														</AppButtonSolid>
													</AlertDialogFooter>
												</AlertDialogContent>
											</AlertDialog>

											{hasChanges(equipment.id) &&
												(savingId === equipment.id ? (
													<Loader2 className='ml-4 h-5 w-5 animate-spin text-blue-500' />
												) : (
													<Check
														className='ml-4 h-5 w-5 cursor-pointer text-green-500 hover:text-green-600'
														onClick={e => {
															e.stopPropagation();
															handleSave(equipment.id);
														}}
													/>
												))}
										</>
									)}
								</div>
								{expandedItems[equipment.id] && (
									<div className='grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-4'>
										<div>
											<dl className=''>
												<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
													<dt className='my-auto text-sm font-medium text-gray-900'>
														Delivered By
													</dt>
													<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
														<div className='flex items-center'>
															<input
																className={`ml-2 h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 ${
																	isReadOnly ? 'cursor-not-allowed bg-gray-50' : ''
																}`}
																id='delivered_by'
																name='delivered_by'
																type='text'
																value={editingData[equipment.id]?.delivered_by || ''}
																onChange={e =>
																	handleInputChange(
																		equipment.id,
																		'delivered_by',
																		e.target.value
																	)
																}
																placeholder='Enter Delivered By..'
																disabled={isReadOnly || savingId === equipment.id}
																readOnly={isReadOnly}
															/>
														</div>
													</dd>
												</div>

												<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
													<dt className='my-auto text-sm font-medium text-gray-900'>Notes</dt>
													<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
														<div className='flex items-center'>
															<input
																className={`ml-2 h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 ${
																	isReadOnly ? 'cursor-not-allowed bg-gray-50' : ''
																}`}
																id='notes'
																name='notes'
																type='text'
																placeholder='Enter Notes..'
																value={editingData[equipment.id]?.notes || ''}
																onChange={e =>
																	handleInputChange(
																		equipment.id,
																		'notes',
																		e.target.value
																	)
																}
																disabled={isReadOnly || savingId === equipment.id}
																readOnly={isReadOnly}
															/>
														</div>
													</dd>
												</div>

												<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
													<RadioGroup
														value={editingData[equipment.id]?.ownership_status || ''}
														onValueChange={value =>
															!isReadOnly &&
															handleInputChange(equipment.id, 'ownership_status', value)
														}
														className='flex gap-8'
														disabled={isReadOnly || savingId === equipment.id}
													>
														<label
															className={`flex items-center ${isReadOnly ? 'cursor-not-allowed opacity-60' : ''}`}
														>
															<RadioGroupItem
																value='owned'
																disabled={isReadOnly || savingId === equipment.id}
															/>
															<span className='ml-3 text-sm font-medium text-gray-800 dark:text-gray-400'>
																Owned
															</span>
														</label>
														<label
															className={`flex items-center ${isReadOnly ? 'cursor-not-allowed opacity-60' : ''}`}
														>
															<RadioGroupItem value='rental' disabled={isReadOnly} />
															<span className='ml-3 text-sm font-medium text-gray-800 dark:text-gray-400'>
																Rental
															</span>
														</label>
													</RadioGroup>
												</div>
											</dl>
										</div>

										<div>
											<dl className=''>
												<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
													<dt className='my-auto text-sm font-medium text-gray-900'>Time</dt>
													<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
														<AppTimePicker
															type='time'
															value={editingData[equipment.id]?.time || ''}
															onTimeChange={(value, type, subType) =>
																!isReadOnly &&
																handleTimeChange(value, type, subType, equipment.id)
															}
															setFormTime={setEditingData}
															currentTime={time =>
																!isReadOnly && setCurrentTime(time, equipment.id)
															}
															disable={isReadOnly || savingId === equipment.id}
														/>
													</dd>
												</div>

												<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
													<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
														<div className='flex items-center'>
															<RadioGroup
																value={editingData[equipment.id]?.return_status || ''}
																onValueChange={value =>
																	!isReadOnly &&
																	handleInputChange(
																		equipment.id,
																		'return_status',
																		value
																	)
																}
																className='flex gap-8'
																disabled={isReadOnly || savingId === equipment.id}
															>
																<label
																	className={`flex items-center ${isReadOnly ? 'cursor-not-allowed opacity-60' : ''}`}
																>
																	<RadioGroupItem
																		value='returned'
																		disabled={
																			isReadOnly || savingId === equipment.id
																		}
																	/>
																	<span className='ml-3 text-sm font-medium text-gray-800 dark:text-gray-400'>
																		Returned?
																	</span>
																</label>
																<label
																	className={`flex items-center ${isReadOnly ? 'cursor-not-allowed opacity-60' : ''}`}
																>
																	<RadioGroupItem
																		value='show_until_returned'
																		disabled={isReadOnly}
																	/>
																	<span className='ml-3 text-sm font-medium text-gray-800 dark:text-gray-400'>
																		Show Until Returned?
																	</span>
																</label>
															</RadioGroup>
														</div>
													</dd>
												</div>
											</dl>
										</div>
									</div>
								)}
							</>
						</div>
					</div>
				))
			) : (
				<div className='border-t py-4 text-center text-sm'>No record found.</div>
			)}
		</div>
	);
}
