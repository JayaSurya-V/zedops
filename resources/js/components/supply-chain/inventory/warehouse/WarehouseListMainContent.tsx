import React, { useState } from 'react';
import WarehouseListTable from '@/components/supply-chain/inventory/warehouse/WarehouseListTable';
import { Button } from '@/components/ui';
import { Plus } from 'lucide-react';
import CreateEditWarehouseForm from '@/components/supply-chain/inventory/warehouse/CreateEditWarehouseForm';
import DrawerWrapperRightMd from '@/components/A_shared/DrawerWrapperRightMd';

const stats = [
	{ name: 'Total Warehouses', value: '03' },
	{ name: 'Active Warehouses', value: '03' },
	{ name: 'Main Warehouses', value: '01' },
	{ name: 'Site Warehouses', value: '02' },
];

export function WarehouseListMainContent() {
	const [openDrawer, setOpenDrawer] = useState(false);

	return (
		<div className=''>
			<div className={'mt-3 rounded-lg border bg-gray-100 p-3'}>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-3'>
						<div className='text-base font-bold'>Warehouse Stats</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>Warehouse stats and details</div>
					</div>

					<div className='ml-auto'>
						<Button variant={'default'} onClick={() => setOpenDrawer(true)}>
							<Plus />
							Add Warehouse
						</Button>
					</div>
				</div>

				<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5'>
					<div className='bg-white'>
						<dl className='mx-auto grid grid-cols-1 gap-px bg-gray-900/5 sm:grid-cols-2 lg:grid-cols-4'>
							{stats.map(stat => (
								<div
									key={stat.name}
									className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'
								>
									<dt className='text-sm/6 font-medium text-gray-500'>{stat.name}</dt>
									<dd className='w-full flex-none text-xl/10 font-medium text-gray-900'>
										{stat.value}
									</dd>
								</div>
							))}
						</dl>
					</div>
				</div>
				<WarehouseListTable />
			</div>

			<DrawerWrapperRightMd
				open={openDrawer}
				setOpen={setOpenDrawer}
				title={'Add Warehouse'}
				children={<CreateEditWarehouseForm />}
			/>
		</div>
	);
}
