import React, { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Project, Material, Unit, selectedMaterial } from '@/interface/projectmanagement.interface';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import AppTimePicker from '@/components/A_shared/AppTimePicker';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { ChevronsUpDown, Check, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TrashIcon } from '@heroicons/react/24/solid';

interface MaterialOption {
	id: number;
	name: string;
}

interface MaterialRow {
	id: number | null;
	material_id: number | null;
	material: string;
	uom: string;
	quantity: string;
	open: boolean;
	input: string;
	adding: boolean;
}

interface FormData {
	project_id: number;
	delivered_by: string;
	delivered_time: string;
	delivered_notes: string;
}

const modifiedMaterial = (deliveredMaterialItems: any) => {
	if (deliveredMaterialItems) {
		return deliveredMaterialItems.map((item: any) => ({
			id: item.id,
			material: item.material.name,
			material_id: item.material_id,
			uom: item.unit.id.toString(),
			quantity: item.quantity.toString(),
			open: false,
			adding: false,
		}));
	}
	return [
		{ id: null, material_id: null, material: '', uom: '', quantity: '', open: false, input: '', adding: false },
	];
};

const MaterialItemDeliveryWLLogFormNew = ({
	project,
	setOpen,
	dailyLogId,
	selectedData = null,
	setMaterials,
	materials,
	setRefresh,
}: {
	project: Project;
	setOpen: (open: boolean) => void;
	dailyLogId: string | number | undefined;
	selectedData?: Material | null;
	setMaterials: (materials: Material[]) => void;
	materials: Material[];
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
	const { units } = usePage().props as unknown as {
		units: Unit[];
	};
	const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);
	const [newMaterial, setNewMaterial] = useState('');
	const [isAdding, setIsAdding] = useState(false);
	const [materialRows, setMaterialRows] = useState<MaterialRow[]>(
		modifiedMaterial(selectedData?.delivered_material_item)
	);
	const [formData, setFormData] = useState<FormData>({
		project_id: project?.id,
		delivered_by: selectedData?.delivered_by ?? '',
		delivered_time: selectedData?.time ?? '',
		delivered_notes: selectedData?.notes ?? '',
	});
	const isEditMode = !!selectedData;

	const [isAddingDelivered, setIsAddingDelivered] = useState(false);

	/*const [materials, setMaterials] = useState<MaterialOption[]>([
		{ id: 1, name: 'Cement' },
		{ id: 2, name: 'Sand' },
	]);*/

	const handleAddRow = () => {
		setMaterialRows([
			...materialRows,
			{
				id: null,
				material_id: null,
				material: '',
				uom: '',
				quantity: '',
				open: false,
				input: '',
				adding: false,
			},
		]);
	};

	const handleRemoveRow = (index: number) => {
		const updated = [...materialRows];
		updated.splice(index, 1);
		setMaterialRows(updated);
	};

	const handleMaterialSelect = (index: number, value: string) => {
		const updated = [...materialRows];
		updated[index].material = value;
		updated[index].open = false;
		updated[index].input = '';
		setMaterialRows(updated);
	};

	const handleAddMaterialOption = (index: number) => {
		const newItem: MaterialOption = {
			id: Date.now(),
			name: materialRows[index].input.trim(),
		};
		setMaterials([...materials, newItem]);
		handleMaterialSelect(index, newItem.name);
	};

	const handleAddMaterial = () => {
		if (newMaterial.trim() !== '') {
			const addFieldValue = () => {
				const newEntry = { id: materials.length + 1, name: newMaterial };
				setMaterials([...materials, newEntry]);
				setSelectedMaterial(newMaterial);
				setNewMaterial('');
			};
			setIsAdding(true);
			router.post(
				'/project-management/materials/add',
				{ name: newMaterial, daily_log_id: dailyLogId, project_id: project?.id },
				{
					onSuccess: () => {
						Toast.success('Material Added successfully');
						addFieldValue();
						setRefresh(prev => !prev);
					},
					onError: error => {
						Toast.error(Object.values(error)[0]);
					},
					onFinish: () => {
						setIsAdding(false);
					},
				}
			);
		}
	};

	const handleSave = () => {
		setIsAddingDelivered(true);
		const routeUrl = selectedData ? 'update-materials-delivered' : 'add-materials-delivered';
		const method = selectedData ? 'put' : 'post';
		router[method](
			route(routeUrl),
			{
				materials: materialRows.map(row => ({
					id: row.id,
					material_id: row.material_id,
					name: row.material,
					uom: row.uom,
					quantity: row.quantity,
				})),
				daily_log_id: dailyLogId,
				...formData,
				id: selectedData?.id || null,
			},
			{
				onSuccess: () => {
					setOpen(false);
					Toast.success(`${selectedData ? 'Updated' : 'Added'} delivered material successfully`);
					setRefresh(prev => !prev);
				},
				onError: error => {
					Toast.error(Object.values(error)[0]);
				},
				onFinish: () => {
					setIsAddingDelivered(false);
				},
			}
		);
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormData({ ...formData, [name]: value });
	};

	const handleTimeChange = (
		value: string,
		type: string,
		subType: 'hour' | 'minutes' | 'meridian'
	) => {
		setFormData((prevData: any) => {
			const [hour = '00', minutes = '00', meridian = 'AM'] =
				prevData[type]?.split(/[: ]/) || [];

			const updatedTime = {
				hour: subType === 'hour' ? value : hour,
				minutes: subType === 'minutes' ? value : minutes,
				meridian: subType === 'meridian' ? value : meridian,
			};

			return {
				...prevData,
				[type]: `${updatedTime.hour}:${updatedTime.minutes} ${updatedTime.meridian}`,
			};
		});
	};

	return (
		<>
			<div className='mx-4 mt-4 rounded-lg bg-white shadow'>
				<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='projectId'>
							Project Name
						</Label>
						<Input
							disabled
							className='mt-2 w-full cursor-not-allowed rounded-lg border px-3 py-2 placeholder:text-gray-900'
							type='text'
							name='project_id'
							placeholder={project?.project_name}
						/>
					</div>

					<div className='col-span-1'>
						<Label className='ml-1' htmlFor='deliveryBy'>
							Delivery By
						</Label>
						<Input
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-400'
							type='text'
							name='delivered_by'
							value={formData?.delivered_by}
							onChange={handleChange}
							placeholder={'Enter Delivery By..'}
						/>
					</div>

					<div className='col-span-1'>
						<Label className='ml-1' htmlFor='deliveryBy'>
							Time
						</Label>
						<div className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-400'>
							<AppTimePicker
								type='delivered_time'
								value={formData?.delivered_time || ''}
								onTimeChange={handleTimeChange}
								setFormTime={setFormData}
							/>
						</div>
					</div>

					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='notes'>
							Notes
						</Label>
						<AppTextAreaField
							label=''
							id='notes'
							name='delivered_notes'
							value={formData?.delivered_notes}
							onChange={handleChange}
							placeholder='Enter Notes..'
						/>
					</div>
				</div>
			</div>

			<div className='mx-4 mb-24 mt-3 rounded-lg bg-white shadow'>
				<div className='col-span-2 px-6 pt-3 text-[16px] font-semibold'>Add Materials</div>

				<div className='col-span-full -mb-2 mt-3'>
					<hr />
				</div>

				<div className='grid grid-cols-12 gap-4 p-6'>
					{materialRows.map((row, index) => (
						<>
							<div key={index} className='contents'>
								<div className='col-span-12'>
									{row.id ? (
										<Button
											variant='outline'
											role='combobox'
											className='w-full cursor-not-allowed justify-between opacity-50'
											disabled
										>
											{row.material || 'Select or add material'}
											<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
										</Button>
									) : (
										<Popover
											open={row.open}
											onOpenChange={open => {
												const updated = [...materialRows];
												updated[index].open = open;
												setMaterialRows(updated);
											}}
										>
											<PopoverTrigger asChild>
												<Button
													variant='outline'
													role='combobox'
													className='w-full justify-between'
												>
													{row.material || 'Select or add material'}
													<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
												</Button>
											</PopoverTrigger>
											<PopoverContent className='max-h-64 w-full p-0'>
												<Command>
													<CommandInput
														placeholder='Search or type to add...'
														value={row.input}
														onValueChange={val => {
															const updated = [...materialRows];
															updated[index].input = val;
															setMaterialRows(updated);
														}}
													/>
													<CommandList>
														<CommandEmpty>
															<div className='px-4 py-2'>
																No material found.
																<Button
																	variant='link'
																	className='ml-2 p-0 text-blue-500'
																	onClick={() => handleAddMaterialOption(index)}
																	disabled={!row?.input?.trim()}
																>
																	Add "{row.input}"
																</Button>
															</div>
														</CommandEmpty>
														<CommandGroup>
															{materials.map(material => (
																<CommandItem
																	key={material.id}
																	value={material.name}
																	onSelect={() => {
																		handleMaterialSelect(index, material.name);
																		materialRows[index].material_id = material?.id;
																	}}
																>
																	<Check
																		className={cn(
																			'mr-2 h-4 w-4',
																			row.material === material.name
																				? 'opacity-100'
																				: 'opacity-0'
																		)}
																	/>
																	{material.name}
																</CommandItem>
															))}
														</CommandGroup>
													</CommandList>
												</Command>
											</PopoverContent>
										</Popover>
									)}
								</div>

								<div className='col-span-5'>
									<Select
										value={row.uom}
										onValueChange={val => {
											const updated = [...materialRows];
											updated[index].uom = val;
											updated[index].id = row.id;
											setMaterialRows(updated);
										}}
										disabled={!!row.id}
									>
										<SelectTrigger className='w-full'>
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

								<div className='col-span-5'>
									<Input
										type='number'
										placeholder='Enter quantity'
										value={row.quantity}
										onChange={e => {
											const updated = [...materialRows];
											updated[index].quantity = e.target.value;
											updated[index].id = row.id;
											setMaterialRows(updated);
										}}
									/>
								</div>

								<div className='col-span-2'>
									<Button variant='ghost' className='' onClick={() => handleRemoveRow(index)}>
										<div className='inline-flex cursor-pointer items-center'>
											<TrashIcon className='h-5 w-5 text-gray-500' />
										</div>
									</Button>
								</div>
							</div>

							{index < materialRows.length - 1 && (
								<div className='col-span-12'>
									<hr className='my-2' />
								</div>
							)}
						</>
					))}

					<div className='col-span-12'>
						<Button variant='outline' className='w-full' onClick={handleAddRow}>
							Add Material
						</Button>
					</div>
				</div>
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button
					variant='default'
					className='w-full capitalize'
					onClick={handleSave}
					disabled={isAddingDelivered}
				>
					{selectedData ? 'update' : isAddingDelivered ? 'Saving...' : 'Save'}
				</Button>
			</div>
		</>
	);
};

export default MaterialItemDeliveryWLLogFormNew;
