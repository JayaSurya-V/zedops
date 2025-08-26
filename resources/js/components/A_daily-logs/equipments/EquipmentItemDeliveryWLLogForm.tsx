import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button, Input } from '@/components/ui';
import { AppInputField } from '@/components/A_shared/AppInputField';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Project } from '@/interface/projectmanagement.interface';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';

const EQUIPMENTS = [
	{ id: 1, value: 'Tractor' },
	{ id: 2, value: 'Drilling Machine' },
	{ id: 3, value: 'Concrete Mixer' },
	{ id: 4, value: 'Concrete Vibrator' },
];

const EquipmentItemDeliveryWLLogForm = ({
	onSave,
	project,
	setOpen,
	dailyLogId,
	setEquipments,
	equipments,
	setRefresh,
}: {
	onSave: (item: any) => void;
	project: Project;
	setOpen: (open: boolean) => void;
	dailyLogId: string | number | undefined;
	setEquipments: (equipments: any[]) => void;
	equipments: any[];
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
	const [selectedEquipment, setSelectedEquipment] = useState<string | null>(null);
	const [newEquipment, setNewEquipment] = useState('');
	const [equipmentItem, setEquipmentItem] = useState('');
	const [isAdding, setIsAdding] = useState(false);
	const [isAddingDelivered, setIsAddingDelivered] = useState(false);

	const handleAddEquipment = () => {
		if (newEquipment.trim() !== '') {
			const addFieldValue = () => {
				const newEntry = { id: equipments.length + 1, name: newEquipment };
				setEquipments([...equipments, newEntry]);
				setSelectedEquipment(newEquipment);
				setNewEquipment('');
			};
			setIsAdding(true);
			router.post(
				'/project-management/equipments/add',
				{ name: newEquipment, daily_log_id: dailyLogId, project_id: project?.id },
				{
					onSuccess: () => {
						Toast.success('Equipment Added successfully');
						addFieldValue();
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
		const findEquipment = equipments?.find(value => value.name === selectedEquipment);
		setIsAddingDelivered(true);
		router.post(
			'/project-management/equipments/add-delivered',
			{ project_id: project?.id, equipment_id: findEquipment?.id, daily_log_id: dailyLogId },
			{
				onSuccess: () => {
					setOpen(false);
					Toast.success('delivered equipment added successfully');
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
							name='project_id'
							placeholder={project?.project_name}
						/>
					</div>

					<div className='relative col-span-2 space-y-3'>
						<Label className='ml-1'>Select or Add Equipment</Label>
						<Select onValueChange={setSelectedEquipment} value={selectedEquipment || ''}>
							<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
								<SelectValue placeholder='Select Equipment' />
							</SelectTrigger>
							<SelectContent>
								{equipments.map(equipment => (
									<SelectItem key={equipment.id} value={equipment.name}>
										{equipment.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>

						<div className='flex items-center gap-2'>
							<Input
								type='text'
								placeholder='Enter new equipment'
								value={newEquipment}
								onChange={e => setNewEquipment(e.target.value)}
								className='w-full'
							/>
							<Button onClick={handleAddEquipment} disabled={!newEquipment.trim() || isAdding}>
								{isAdding ? 'Adding...' : 'Add'}
							</Button>
						</div>
					</div>
				</div>
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button variant='default' className='w-full capitalize' onClick={handleSave} disabled={isAddingDelivered}>
					{isAddingDelivered ? 'Saving...' : 'Save'}
				</Button>
			</div>
		</>
	);
};

export default EquipmentItemDeliveryWLLogForm;
