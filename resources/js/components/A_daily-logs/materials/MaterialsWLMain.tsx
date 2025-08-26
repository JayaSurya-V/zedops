import { useEffect, useState } from 'react';
import { Wrench, Plus } from 'lucide-react';
import MaterialNotesWLForm from '@/components/A_daily-logs/materials/MaterialNotesWLForm';
import MaterialItemsUsedWLList from '@/components/A_daily-logs/materials/MaterialItemsUsedWLList';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { Button } from '@/components/ui';
import MaterialItemUsedWLLogForm from '@/components/A_daily-logs/materials/MaterialItemUsedWLLogForm';
import { DailyLog, Unit, Material, Project } from '@/interface/projectmanagement.interface';
import axios from 'axios';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import MaterialItemDeliveryWLLogFormNew from '@/components/A_daily-logs/materials/MaterialItemDeliveryWLLogFormNew';
import MaterialItemsDeliveredWLListNew from '@/components/A_daily-logs/materials/MaterialItemsDeliveredWLListNew';

export default function MaterialsWLMain() {
	const { project, dailyLogDetails, units } = usePage().props as unknown as {
		project: Project;
		dailyLogDetails?: DailyLog;
		units: Unit[];
	};
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const [materials, setMaterials] = useState<Material[]>([]);
	const [materialNotes, setMaterialNotes] = useState({
		notes: '',
	});
	const [refresh, setRefresh] = useState(false);
	const [openMaterialItemDeliveredDrawer, setOpenMaterialItemDeliveredDrawer] = useState(false);
	const [openMaterialItemUsedDrawer, setOpenMaterialItemUsedDrawer] = useState(false);
	const [materialItemsDelivered, setMaterialItemsDelivered] = useState<any[]>([]);
	const [materialItemsUsed, setMaterialItemsUsed] = useState<any[]>([]);
	const [structuredMaterialUsedDataList, setStructuredMaterialUsedDataList] = useState<any[]>([]);
	const [enableSave, setEnableSave] = useState(false);
	const [addingNotes, setAddingNotes] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	// Add permission checks
	const hasNoAccess = auth.user.permissions.includes('projects.dailylog.none');
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	useEffect(() => {
		const getMaterials = async () => {
			const materialsData = await axios.get(
				`/project-management/materials?logId=${dailyLogDetails?.id}&projectId=${project?.id}`
			);
			if (materialsData.data) {
				setMaterials(materialsData?.data?.materials);
				setMaterialItemsDelivered(materialsData?.data?.deliveredMaterial);
				setMaterialItemsUsed(materialsData?.data?.usedMaterial);
				setMaterialNotes(materialsData?.data?.notes);
				setStructuredMaterialUsedDataList(materialsData?.data?.structuredMaterialUsedDataList);
				setIsLoading(false);
			}
		};
		getMaterials();
	}, [refresh]);

	const handleAddNotes = () => {
		setAddingNotes(true);
		router.post(
			`/project-management/materials/add-notes`,
			{
				daily_log_id: dailyLogDetails?.id,
				project_id: project?.id,
				...materialNotes,
			},
			{
				onSuccess: () => {
					Toast.success('Material Notes added successfully');
				},
				onError: () => {
					Toast.error('Failed to add Material Notes');
				},
				onFinish: () => {
					setEnableSave(false);
					setAddingNotes(false);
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
							<Wrench className='mr-3 mt-1 h-5 w-5' />
							Material Items Delivered
						</h3>
						{!isReadOnly && (
							<div className='ml-auto'>
								<Button variant={'default'} onClick={() => setOpenMaterialItemDeliveredDrawer(true)}>
									<Plus />
									Add
								</Button>
							</div>
						)}
					</div>
					<MaterialItemsDeliveredWLListNew
						setRefresh={setRefresh}
						deliveredMaterial={materialItemsDelivered}
						isReadOnly={isReadOnly}
						units={units}
						materials={materials}
						isLoading={isLoading}
					/>
				</div>

				<div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Wrench className='mr-3 mt-1 h-5 w-5' />
							Material Items Used
						</h3>
						{!isReadOnly && (
							<div className='ml-auto'>
								<Button variant={'default'} onClick={() => setOpenMaterialItemUsedDrawer(true)}>
									<Plus />
									Add
								</Button>
							</div>
						)}
					</div>
					<MaterialItemsUsedWLList
						materials={structuredMaterialUsedDataList}
						project={project}
						dailyLogId={dailyLogDetails?.id}
						setRefresh={setRefresh}
						usedMaterial={materialItemsUsed}
						isReadOnly={isReadOnly}
						isLoading={isLoading}
					/>
				</div>

				<div className='overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<Wrench className='mr-3 mt-1 h-5 w-5' />
							Material Notes
						</h3>
						{!isReadOnly && enableSave && (
							<div className='ml-auto'>
								<Button variant={'default'} onClick={handleAddNotes} disabled={addingNotes}>
									{addingNotes ? 'Adding...' : 'Save'}
								</Button>
							</div>
						)}
					</div>
					<MaterialNotesWLForm
						handleChange={value => {
							if (!isReadOnly) {
								setMaterialNotes(prev => ({ ...prev, notes: value }));
								setEnableSave(true);
							}
						}}
						materialNotes={materialNotes?.notes || ''}
						isReadOnly={isReadOnly || addingNotes}
					/>
				</div>
			</div>

			{!isReadOnly && (
				<>
					<DrawerWrapperRight
						open={openMaterialItemDeliveredDrawer}
						setOpen={setOpenMaterialItemDeliveredDrawer}
						title='Add Material Item Delivered Log'
					>
						<MaterialItemDeliveryWLLogFormNew
							setMaterials={setMaterials}
							materials={materials}
							project={project}
							setRefresh={setRefresh}
							setOpen={setOpenMaterialItemDeliveredDrawer}
							dailyLogId={dailyLogDetails?.id}
						/>
					</DrawerWrapperRight>

					<DrawerWrapperRight
						open={openMaterialItemUsedDrawer}
						setOpen={setOpenMaterialItemUsedDrawer}
						title='Material Item Used Log'
					>
						<MaterialItemUsedWLLogForm
							dailyLogId={dailyLogDetails?.id}
							setOpen={setOpenMaterialItemUsedDrawer}
							project={project}
							setRefresh={setRefresh}
							usedMaterial={materialItemsUsed}
							materials={structuredMaterialUsedDataList}
						/>
					</DrawerWrapperRight>
				</>
			)}
		</div>
	);
}
