import React, { useEffect, useState } from 'react';
import InspectionsWLList from '@/components/A_daily-logs/inspection/InspectionsWLList';
import { Plus, ShieldAlert, Tractor } from 'lucide-react';
import axios from 'axios';

export default function InspectionsWLMain({
	dailyLogId,
	projectId,
}: {
	dailyLogId: number | undefined | string;
	projectId: number | undefined | string;
}) {
	const [inspections, setInspections] = useState([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const fetchInspections = async () => {
			const response = await axios.get(`/project-management/inspections/${dailyLogId}`);
			if (response.data && response.data.inspections) {
				setInspections(response.data.inspections);
				setIsLoading(false);
			}
		};
		fetchInspections();
	}, []);

	return (
		<div className='px-3'>
			<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2'>
				<div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<ShieldAlert className='mr-3 mt-1 h-5 w-5' />
							Inspection Logs
						</h3>
						{/*<div className='ml-auto'>
							<Button variant={'default'} onClick={() => setOpenEquipmentItemUsedDrawer(true)}>
								<Plus />
								Add
							</Button>
						</div>*/}
					</div>
					<InspectionsWLList inspections={inspections} isLoading={isLoading} />
				</div>
			</div>
		</div>
	);
}
