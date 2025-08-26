import React, { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Project } from '@/interface/projectmanagement.interface';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { Loader2 } from 'lucide-react';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

interface SelectedEquipment {
	equipment_name: string;
	quantity_used: number;
	cost_code: string;
	description: string;
}

const EQUIPMENTS = [
	{ id: 1, value: 'Tractor' },
	{ id: 2, value: 'Drilling Machine' },
	{ id: 3, value: 'Concrete Mixer' },
	{ id: 4, value: 'Concrete Vibrator' },
];

const COST_CODE = [
	{ id: 1, value: 'Aggregate' },
	{ id: 2, value: 'Anchor Bolts' },
	{ id: 3, value: 'Baths' },
	{ id: 4, value: 'Backfill, General' },
];

export default function EquipmentItemUsedWLLogForm({
	dailyLogId,
	project,
	equipments,
	updateEquipmentData,
	setOpen,
	setRefresh,
}: {
	dailyLogId: number | undefined | string;
	project: Project;
	equipments?: any;
	updateEquipmentData?: any;
	setOpen?: (open: boolean) => void;
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
}) {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [selectedEquipment, setSelectedEquipment] = useState<SelectedEquipment>({
		equipment_name: updateEquipmentData?.equipment?.name || '',
		quantity_used: updateEquipmentData?.quantity_used || 0,
		cost_code: updateEquipmentData?.cost_code || '',
		description: updateEquipmentData?.description || '',
	});

	const findEquipmentById = (name: string) => {
		return equipments?.find((equipment: any) => equipment.name === name);
	};

	const handleSave = () => {
		setIsSubmitting(true);
		const findEquipment = findEquipmentById(selectedEquipment?.equipment_name);
		router.post(
			'/project-management/equipments/add-used',
			{ project_id: project?.id, ...selectedEquipment, equipment_id: findEquipment?.id, daily_log_id: dailyLogId },
			{
				onSuccess: () => {
					setOpen?.(false);
					setRefresh(prev => !prev);
					Toast.success('used equipment added successfully');
				},
				onError: () => {
					Toast.error('Failed to add used equipment');
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			}
		);
	};

	const handleUpdate = () => {
		setIsSubmitting(true);
		const findEquipment = findEquipmentById(selectedEquipment?.equipment_name);
		router.put(
			`/project-management/equipments/update-used/${updateEquipmentData?.id}`,
			{ project_id: project?.id, ...selectedEquipment, equipment_id: findEquipment?.id, daily_log_id: dailyLogId },
			{
				onSuccess: () => {
					setOpen?.(false);
					setRefresh(prev => !prev);
					Toast.success('used equipment updated successfully');
				},
				onError: () => {
					Toast.error('Failed to update used equipment');
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			}
		);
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
						<Label className='ml-1'>Select Equipment</Label>
						<Select
							value={selectedEquipment?.equipment_name}
							onValueChange={value => setSelectedEquipment({ ...selectedEquipment, equipment_name: value })}
						>
							<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
								<SelectValue placeholder='Select Equipment' />
							</SelectTrigger>
							<SelectContent>
								{equipments?.map((code: any) => (
									<SelectItem key={code.id} value={code.name}>
										{code.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className='relative col-span-1'>
						<Label className='ml-1'>Cost Code</Label>
						<Select
							value={selectedEquipment?.cost_code}
							onValueChange={value => setSelectedEquipment({ ...selectedEquipment, cost_code: value })}
						>
							<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
								<SelectValue placeholder='Select Cost Code' />
							</SelectTrigger>
							<SelectContent>
								{COST_CODE.map((code: any) => (
									<SelectItem key={code.id} value={code.value}>
										{code.value}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className='relative col-span-2'>
						<Label className='ml-1'>Description</Label>
						<AppTextAreaField
							label=''
							id='description'
							name='description'
							value={selectedEquipment?.description}
							onChange={e => setSelectedEquipment({ ...selectedEquipment, description: e.target.value })}
							placeholder='Enter Description'
						/>
					</div>
				</div>
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				{updateEquipmentData ? (
					<Button variant='default' className='w-full capitalize' onClick={handleUpdate} disabled={isSubmitting}>
						{isSubmitting && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
						{isSubmitting ? 'Updating...' : 'Update'}
					</Button>
				) : (
					<Button variant='default' className='w-full capitalize' onClick={handleSave} disabled={isSubmitting}>
						{isSubmitting && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
						{isSubmitting ? 'Saving...' : 'Save'}
					</Button>
				)}
			</div>
		</>
	);
}
