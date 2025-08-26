import React, { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Material, MaterialItemsUsed, Project, selectedMaterial } from '@/interface/projectmanagement.interface';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { Loader2 } from 'lucide-react';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';
interface UsedStructureMaterial {
	id: number | null;
	material_name: string;
	material_id: number | null;
	unit: string;
	unit_id: number | null;
	quantity: number;
}
export default function MaterialItemUsedWLLogForm({
	project,
	materials,
	dailyLogId,
	setOpen,
	setRefresh,
	usedMaterial,
	updateMaterialData,
}: {
	project?: Project;
	materials?: UsedStructureMaterial[];
	usedMaterial?: MaterialItemsUsed[];
	dailyLogId?: string | number | undefined;
	setOpen?: (open: boolean) => void;
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
	updateMaterialData?: MaterialItemsUsed;
}) {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const findMaterialById = (id: number) => {
		return materials?.filter((material: UsedStructureMaterial) => material?.material_id === id);
	};
	const findMaterialByName = (name: string) => {
		return materials?.filter((material: UsedStructureMaterial) => material?.material_name === name);
	};
	const [chooseMaterial, setChooseMaterial] = useState<UsedStructureMaterial[]>(
		updateMaterialData?.unit ? (findMaterialById(updateMaterialData?.material_id ?? null) ?? []) : []
	);

	const [selectedMaterial, setSelectedMaterial] = useState<selectedMaterial>({
		material_name: updateMaterialData?.material?.name || '',
		material_id: updateMaterialData?.material_id || null,
		unit_id: updateMaterialData?.unit_id || null,
		quantity_used: updateMaterialData?.quantity_used || 0,
		notes: updateMaterialData?.notes || '',
		uom: updateMaterialData?.unit?.name || '',
	});
	const existQuantity = materials?.reduce((total, material) => {
		if (
			material?.material_id === updateMaterialData?.material_id &&
			material?.unit_id === updateMaterialData?.unit_id
		) {
			return total + material.quantity;
		}
		return total;
	}, 0);

	const [maximumQuantity, setMaximumQuantity] = useState<number | null>(
		(existQuantity || 0) - (updateMaterialData?.total_quantity_used || 0)
	);
	const totalUsedQuantity = (value: string) => {
		const total = usedMaterial?.filter((material: MaterialItemsUsed) => material?.unit?.name === value);
		return total?.reduce((total, material) => total + (material?.quantity_used || 0), 0);
	};
	const handleMaterialChange = (value: string) => {
		const selectedMaterialData = findMaterialByName(value);
		setChooseMaterial(selectedMaterialData ?? []);
		if (selectedMaterialData) {
			setSelectedMaterial(prev => ({
				...prev,
				material_name: value,
				material_id: selectedMaterialData[0]?.material_id || null,
			}));
		}
	};
	const handleUnitChange = (value: string) => {
		let unit: number | null = null;
		const usedMaterial = totalUsedQuantity(value);
		const allSameUnitQuantity = chooseMaterial?.reduce((total, material) => {
			if (material?.unit === value) {
				unit = material?.unit_id;
				return total + material?.quantity;
			}
			return total;
		}, 0);

		setMaximumQuantity(allSameUnitQuantity - (usedMaterial || 0));
		setSelectedMaterial(prev => ({
			...prev,
			uom: value,
			unit_id: unit,
		}));
	};

	const handleSave = () => {
		setIsSubmitting(true);
		router.post(
			'/project-management/materials/add-used',
			{
				project_id: project?.id,
				...selectedMaterial,
				daily_log_id: dailyLogId,
				maximumQuantity,
			},
			{
				onSuccess: () => {
					setOpen?.(false);
					setRefresh(prev => !prev);
					Toast.success('used material added successfully');
				},
				onError: error => {
					Toast.error(Object.values(error)[0]);
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			}
		);
	};

	const handleUpdate = () => {
		setIsSubmitting(true);
		router.put(
			`/project-management/materials/update-used/${updateMaterialData?.id}`,
			{
				project_id: project?.id,
				...selectedMaterial,
				daily_log_id: dailyLogId,
				// material_id: findMaterial?.material?.id,
				exist_used_quantity: updateMaterialData?.quantity_used,
				// maximumQuantity,
			},
			{
				onSuccess: () => {
					setOpen?.(false);
					setRefresh(prev => !prev);
					Toast.success('used material updated successfully');
				},
				onError: error => {
					Toast.error(Object.values(error)[0]);
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			}
		);
	};

	const removeDuplicate = () => {
		// const uniqueUnit = [...new Set(materials?.map(material => material?.unit))];
		return [...new Set(materials?.map(material => material?.material_name))];
	};
	const removeUnitDuplicates = (materials: UsedStructureMaterial[]) => {
		return [...new Set(materials?.map(material => material?.unit))];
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
							id='projectId'
							value={project?.project_name}
							placeholder='GASCO LPG Storage Capacity Expansion (Phase-II) (2315)'
						/>
					</div>
					<div className='relative col-span-1'>
						<Label className='ml-1'>Select Material</Label>
						<Select
							onValueChange={handleMaterialChange}
							value={selectedMaterial?.material_name || ''}
							disabled={isSubmitting}
						>
							<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
								<SelectValue placeholder='Select Material' />
							</SelectTrigger>
							<SelectContent>
								{removeDuplicate()?.map((material, index) => (
									<SelectItem key={index} value={material || ''}>
										{material}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className='relative col-span-1'>
						<Label className='ml-1'>UOM (Unit of Measure)</Label>
						<Select
							onValueChange={handleUnitChange}
							value={selectedMaterial?.uom || ''}
							disabled={chooseMaterial?.length === 0}
						>
							<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
								<SelectValue placeholder='Select Unit' />
							</SelectTrigger>
							<SelectContent>
								{removeUnitDuplicates(chooseMaterial)?.map((unit, index) => (
									<SelectItem key={index} value={unit || ''}>
										{unit}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className='col-span-full'>
						<Label className='ml-1'>Quantity</Label>
						<div className='relative'>
							<Input
								className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'
								type='text'
								id='quantity_user'
								value={selectedMaterial?.quantity_used || 0}
								onChange={e => {
									const value = Number(e.target.value);
									if (value <= (maximumQuantity || 0)) {
										setSelectedMaterial(prev => ({ ...prev, quantity_used: value }));
									}
								}}
								placeholder='Enter Quantity'
								disabled={isSubmitting}
							/>
							{maximumQuantity ? (
								<span className='absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-500'>
									Max: {maximumQuantity}
								</span>
							) : null}
						</div>
					</div>

					<div className='relative col-span-2'>
						<Label className='ml-1'>Description</Label>
						<AppTextAreaField
							label=''
							id='notes'
							name='notes'
							value={selectedMaterial?.notes || ''}
							onChange={e => setSelectedMaterial(prev => ({ ...prev, notes: e.target.value }))}
							placeholder='Enter Description'
							disabled={isSubmitting}
						/>
					</div>
				</div>
				<div className='text-center text-red-500'>{maximumQuantity === 0 ? 'No more quantity available' : ''}</div>
			</div>
			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				{updateMaterialData ? (
					<Button
						variant='default'
						className='w-full capitalize'
						onClick={handleUpdate}
						disabled={maximumQuantity === 0}
					>
						{isSubmitting && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
						{isSubmitting ? 'Updating...' : 'Update'}
					</Button>
				) : (
					<Button variant='default' className='w-full capitalize' onClick={handleSave} disabled={maximumQuantity === 0}>
						{isSubmitting && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
						{isSubmitting ? 'Saving...' : 'Save'}
					</Button>
				)}
			</div>
		</>
	);
}
