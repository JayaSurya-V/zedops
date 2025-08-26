import React, { useEffect, useState } from 'react';
import { HardHat } from 'lucide-react';
// import { Button } from '@/components/ui';
import IncidentsWLList from '@/components/A_daily-logs/incidents/IncidentsWLList';
import axios from 'axios';

export default function IncidentsWLMain({ dailyLogId }: { dailyLogId: number | undefined | string }) {
	const [incidents, setIncidents] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	useEffect(() => {
		const fetchIncidents = async () => {
			const response = await axios.get(`/project-management/get-incidents/${dailyLogId}`);
			if (response.data && response.data.incidents) {
				setIncidents(response.data.incidents);
				setIsLoading(false);
			}
		};
		fetchIncidents();
	}, []);
	return (
		<div className='px-3'>
			<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2'>
				<div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<HardHat className='mr-3 mt-1 h-5 w-5' />
							Incident Logs
						</h3>
						{/*<div className='ml-auto'>
							<Button variant={'default'} onClick={() => setOpenEquipmentItemUsedDrawer(true)}>
								<Plus />
								Add
							</Button>
						</div>*/}
					</div>
					<IncidentsWLList incidents={incidents} isLoading={isLoading}/>
				</div>
			</div>
		</div>
	);
}
