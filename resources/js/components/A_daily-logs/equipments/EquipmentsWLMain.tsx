import React, { useEffect, useState } from 'react';
import { Tractor, Plus } from 'lucide-react';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { Button } from '@/components/ui';
import EquipmentNotesWLForm from '@/components/A_daily-logs/equipments/EquipmentNotesWLForm';
import EquipmentItemUsedWLLogForm from '@/components/A_daily-logs/equipments/EquipmentItemUsedWLLogForm';
import EquipmentItemDeliveryWLLogForm from '@/components/A_daily-logs/equipments/EquipmentItemDeliveryWLLogForm';
import EquipmentItemsUsedWLList from '@/components/A_daily-logs/equipments/EquipmentItemsUsedWLList';
import EquipmentItemsDeliveredWLList from '@/components/A_daily-logs/equipments/EquipmentItemsDeliveredWLList';
import axios from 'axios';
import { Project } from '@/interface/projectmanagement.interface';
import { DailyLog } from '@/interface/projectmanagement.interface';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';

export default function EquipmentsWLMain() {
	const { project, dailyLogDetails } = usePage().props as unknown as {
		project: Project;
		dailyLogDetails?: DailyLog;
	};
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const hasNoAccess = auth.user.permissions.includes('projects.dailylog.none');
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	const [openEquipmentItemDeliveredDrawer, setOpenEquipmentItemDeliveredDrawer] = useState(false);
	const [openEquipmentItemUsedDrawer, setOpenEquipmentItemUsedDrawer] = useState(false);
	const [equipmentItemsDelivered, setEquipmentItemsDelivered] = useState<any[]>([]);
	const [equipmentItemsUsed, setEquipmentItemsUsed] = useState<any[]>([]);
	const [equipmentNotes, setEquipmentNotes] = useState({
		notes: '',
	});
	const [enableSave, setEnableSave] = useState(false);
	const [equipments, setEquipments] = useState<any[]>([]);
	const [refresh, setRefresh] = useState<boolean>(false);
	const [addingNotes, setAddingNotes] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const handleAddDeliveredEquipment = (newItem: any) => {
		setEquipmentItemsDelivered(prevItems => [...prevItems, newItem]);
		setOpenEquipmentItemDeliveredDrawer(false);
	};
	useEffect(() => {
		const getEquipments = async () => {
			const equipmentsData = await axios.get(
				`/project-management/equipments?logId=${dailyLogDetails?.id}&projectId=${project?.id}`
			);
			if (equipmentsData.data) {
				setEquipments(equipmentsData?.data?.equipments);
				setEquipmentItemsDelivered(equipmentsData?.data?.deliveredEquipment);
				setEquipmentItemsUsed(equipmentsData?.data?.usedEquipment);
				setEquipmentNotes(equipmentsData?.data?.equipmentNotes);
				setIsLoading(false);
			}
		};
		getEquipments();
	}, [refresh]);

	const handleAddNotes = () => {
		setAddingNotes(true);
		if (isReadOnly) return;
		router.post(
			`/project-management/equipments/add-notes`,
			{
				daily_log_id: dailyLogDetails?.id,
				project_id: project?.id,
				...equipmentNotes,
			},
			{
				onSuccess: () => {
					Toast.success('Equipment Notes added successfully');
				},
				onError: () => {
					Toast.error('Failed to add Equipment Notes');
				},
				onFinish: () => {
					setAddingNotes(false);
					setEnableSave(false);
				},
			}
		);
	};

	if (hasNoAccess) {
		return null;
	}

	return (
		<div className='px-3'>
			<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2'>
				<div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Tractor className='mr-3 mt-1 h-5 w-5' />
							Equipment Items Delivered
						</h3>
						{!isReadOnly && (
							<div className='ml-auto'>
								<Button variant={'default'} onClick={() => setOpenEquipmentItemDeliveredDrawer(true)}>
									<Plus />
									Add
								</Button>
							</div>
						)}
					</div>
					<EquipmentItemsDeliveredWLList
						setRefresh={setRefresh}
						equipments={equipmentItemsDelivered}
						isReadOnly={isReadOnly}
					/>
				</div>

				<div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Tractor className='mr-3 mt-1 h-5 w-5' />
							Equipment Items Used
						</h3>
						{!isReadOnly && (
							<div className='ml-auto'>
								<Button variant={'default'} onClick={() => setOpenEquipmentItemUsedDrawer(true)}>
									<Plus />
									Add
								</Button>
							</div>
						)}
					</div>
					<EquipmentItemsUsedWLList
						equipments={equipmentItemsUsed}
						setRefresh={setRefresh}
						projectId={project?.id}
						dailyLogId={dailyLogDetails?.id}
						isReadOnly={isReadOnly}
						isLoading={isLoading}
					/>
				</div>

				<div className='overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Tractor className='mr-3 mt-1 h-5 w-5' />
							Equipment Notes
						</h3>
						{!isReadOnly && enableSave && (
							<div className='ml-auto'>
								<Button variant={'default'} onClick={handleAddNotes} disabled={addingNotes}>
									{addingNotes ? 'Adding...' : 'Save'}
								</Button>
							</div>
						)}
					</div>
					<EquipmentNotesWLForm
						equipmentNotes={equipmentNotes?.notes || ''}
						handleChange={value => {
							if (!isReadOnly) {
								setEquipmentNotes(prev => ({ ...prev, notes: value }));
								setEnableSave(true);
							}
						}}
						isReadOnly={isReadOnly}
					/>
				</div>
			</div>

			{!isReadOnly && (
				<>
					<DrawerWrapperRight
						open={openEquipmentItemDeliveredDrawer}
						setOpen={setOpenEquipmentItemDeliveredDrawer}
						title='Equipment Item Delivered Log'
					>
						<EquipmentItemDeliveryWLLogForm
							onSave={handleAddDeliveredEquipment}
							project={project}
							dailyLogId={dailyLogDetails?.id}
							setOpen={setOpenEquipmentItemDeliveredDrawer}
							setEquipments={setEquipments}
							equipments={equipments}
							setRefresh={setRefresh}
						/>
					</DrawerWrapperRight>

					<DrawerWrapperRight
						open={openEquipmentItemUsedDrawer}
						setOpen={setOpenEquipmentItemUsedDrawer}
						title='Equipment Item Used Log'
					>
						<EquipmentItemUsedWLLogForm
							dailyLogId={dailyLogDetails?.id}
							project={project}
							setOpen={setOpenEquipmentItemUsedDrawer}
							setRefresh={setRefresh}
							equipments={equipments}
						/>
					</DrawerWrapperRight>
				</>
			)}
		</div>
	);
}
