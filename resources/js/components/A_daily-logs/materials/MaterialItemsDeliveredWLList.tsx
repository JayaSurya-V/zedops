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
import { DeliveredMaterial, Unit } from '@/interface/projectmanagement.interface';
import { Check, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
}

export default function MaterialItemsDeliveredWLList({
	deliveredMaterial,
	setRefresh,
	isReadOnly,
	units,
}: MaterialItemsDeliveredWLListProps) {
	const [editingData, setEditingData] = useState<{ [key: number]: DeliveredMaterial }>(
		deliveredMaterial?.reduce((acc, item) => ({ ...acc, [item.id]: { ...item } }), {})
	);
	const [originalData, setOriginalData] = useState<{ [key: number]: DeliveredMaterial }>(
		deliveredMaterial?.reduce((acc, item) => ({ ...acc, [item.id]: { ...item } }), {})
	);
	const [expandedItems, setExpandedItems] = useState<{ [key: number]: boolean }>({});
	const [isAlertOpen, setIsAlertOpen] = useState<number | null>(null);
	const [savingId, setSavingId] = useState<number | null>(null);
	const [deletingId, setDeletingId] = useState<number | null>(null);

	const hasChanges = (id: number): boolean => {
		const original = originalData[id];
		const edited = editingData[id];
		if (!original || !edited) return false;

		return (
			original.delivered_by !== edited.delivered_by ||
			original.time !== edited.time ||
			original.quantity_delivered !== edited.quantity_delivered ||
			original.quantity_back_order !== edited.quantity_back_order ||
			original.quantity_used !== edited.quantity_used ||
			original.notes !== edited.notes ||
			original.unit_id !== edited.unit_id
		);
	};

	const handleinputChange = (id: number, field: string, value: string | null) => {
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
		router.put(
			'/project-management/materials/update-delivered',
			{
				...editingData[id],
			},
			{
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
					Toast.success('Material delivered updated successfully');
					setRefresh(prev => !prev);
				},
				onError: () => {
					Toast.error('Failed to update delivered material');
				},
				onFinish: () => {
					setSavingId(null);
				},
			}
		);
	};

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

	const setCurrentTime = (time: string, id: number) => {
		handleinputChange(id, 'time', time);
	};

	const toggleAccordion = (id: number) => {
		setExpandedItems(prev => ({
			...prev,
			[id]: !prev[id],
		}));
	};

	// Update both editingData and originalData when deliveredMaterial changes
	useEffect(() => {
		const newData = deliveredMaterial?.reduce((acc, item) => ({ ...acc, [item.id]: { ...item } }), {});
		setEditingData(newData);
		setOriginalData(newData);
	}, [deliveredMaterial]);

	return (
		<div className='space-y-4'>
			{deliveredMaterial?.map(material => (
				<div key={material.id} className='border-t border-gray-200'>
					<div className='mx-5 my-4 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
						<div
							className='flex cursor-pointer items-center border-b bg-gray-100 px-6 py-2'
							onClick={() => toggleAccordion(material.id)}
						>
							<PencilSquareIcon className='h-5 w-5 text-gray-500' />
							<span className='ml-2 flex-1 text-sm font-bold text-gray-900'>{material.material.name}</span>

							{expandedItems[material.id] ? (
								<ChevronUp className='mr-2 h-5 w-5 text-gray-500' />
							) : (
								<ChevronDown className='mr-2 h-5 w-5 text-gray-500' />
							)}

							<AlertDialog open={isAlertOpen === material.id} onOpenChange={() => setIsAlertOpen(material.id)}>
								<AlertDialogTrigger asChild>
									<TrashIcon className={'h-5 w-5 cursor-pointer text-gray-500'} onClick={e => e.stopPropagation()} />
								</AlertDialogTrigger>
								<AlertDialogContent>
									<AlertDialogHeader>
										<AlertDialogTitle>Are you sure?</AlertDialogTitle>
										<AlertDialogDescription>
											This action cannot be undone. This will permanently delete this material entry.
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AppOutlineButton
											title='Cancel'
											onClick={() => setIsAlertOpen(null)}
											disabled={deletingId === material.id}
										/>
										<AppButtonSolid
											title={deletingId === material.id ? 'Deleting...' : 'Delete'}
											onClick={() => handleDelete(material.id)}
											disabled={deletingId === material.id}
											className={deletingId === material.id ? 'opacity-50' : ''}
										/>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>
							{hasChanges(material.id) &&
								(savingId === material.id ? (
									<Loader2 className='ml-4 h-5 w-5 animate-spin text-blue-500' />
								) : (
									<Check
										className='ml-4 h-5 w-5 cursor-pointer text-green-500 hover:text-green-600'
										onClick={e => {
											e.stopPropagation();
											handleSave(material.id);
										}}
									/>
								))}
						</div>

						{expandedItems[material.id] && (
							<div className='grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-4'>
								<div>
									<dl className=''>
										<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
											<dt className='my-auto text-sm font-medium text-gray-900'>Delivered By</dt>
											<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
												<div className='flex items-center'>
													<input
														className={`ml-2 h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 ${
															isReadOnly ? 'cursor-not-allowed bg-gray-50' : ''
														}`}
														value={editingData[material.id]?.delivered_by || ''}
														onChange={e => handleinputChange(material.id, 'delivered_by', e.target.value)}
														placeholder='Enter Delivered By..'
														disabled={savingId === material.id}
													/>
												</div>
											</dd>
										</div>

										<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
											<dt className='my-auto text-sm font-medium text-gray-900'>QTY Delivered</dt>
											<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
												<div className='flex items-center'>
													<input
														// className='ml-2 h-8 w-full rounded-md border-gray-200 px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
														className={`ml-2 h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 ${
															isReadOnly ? 'cursor-not-allowed bg-gray-50' : ''
														}`}
														type='number'
														value={editingData[material.id]?.quantity_delivered || ''}
														onChange={e => handleinputChange(material.id, 'quantity_delivered', e.target.value)}
														placeholder='Enter QTY Delivered..'
														disabled={savingId === material.id}
													/>
												</div>
											</dd>
										</div>

										<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
											<dt className='my-auto text-sm font-medium text-gray-900'>QTY Used</dt>
											<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
												<div className='flex items-center'>
													<input
														// className='ml-2 h-8 w-full rounded-md border-gray-200 px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
														className={`ml-2 h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 ${'cursor-not-allowed bg-gray-50'}`}
														type='number'
														value={editingData[material.id]?.quantity_used || ''}
														onChange={e => handleinputChange(material.id, 'quantity_used', e.target.value)}
														placeholder='Enter QTY Used..'
														disabled={true}
													/>
												</div>
											</dd>
										</div>

										<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
											<dt className='my-auto text-sm font-medium text-gray-900'>UOM</dt>
											<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
												<div className='flex items-center'>
													<Select
														value={editingData[material.id]?.unit_id?.toString()}
														onValueChange={value => handleinputChange(material.id, 'unit_id', value)}
													>
														<SelectTrigger
															className={`ml-2 h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 ${
																isReadOnly ? 'cursor-not-allowed bg-gray-50' : ''
															}`}
														>
															<SelectValue placeholder='Select UOM' />
														</SelectTrigger>
														<SelectContent>
															{units.map(unit => (
																<SelectItem key={unit.id} value={unit.id.toString()}>
																	{unit.name}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</dd>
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
													value={editingData[material.id]?.time || ''}
													onTimeChange={(value, type, subType) => handleTimeChange(value, type, subType, material.id)}
													setFormTime={setEditingData}
													currentTime={time => setCurrentTime(time, material.id)}
												/>
											</dd>
										</div>

										<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
											<dt className='my-auto text-sm font-medium text-gray-900'>QTY Back Ordered</dt>
											<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
												<div className='flex items-center'>
													<input
														// className='ml-2 h-8 w-full rounded-md border-gray-200 px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
														className={`ml-2 h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 ${
															isReadOnly ? 'cursor-not-allowed bg-gray-50' : ''
														}`}
														type='number'
														value={editingData[material.id]?.quantity_back_order || ''}
														onChange={e => handleinputChange(material.id, 'quantity_back_order', e.target.value)}
														placeholder='Enter QTY Back Ordered..'
														disabled={savingId === material.id}
													/>
												</div>
											</dd>
										</div>

										<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
											<dt className='my-auto text-sm font-medium text-gray-900'>Notes</dt>
											<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
												<div className='flex items-center'>
													<input
														// className='ml-2 h-8 w-full rounded-md border-gray-200 px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
														className={`ml-2 h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 ${
															isReadOnly ? 'cursor-not-allowed bg-gray-50' : ''
														}`}
														value={editingData[material.id]?.notes || ''}
														onChange={e => handleinputChange(material.id, 'notes', e.target.value)}
														placeholder='Enter Your Notes..'
														disabled={savingId === material.id}
													/>
												</div>
											</dd>
										</div>
									</dl>
								</div>
							</div>
						)}
					</div>
				</div>
			))}
		</div>
	);
}
