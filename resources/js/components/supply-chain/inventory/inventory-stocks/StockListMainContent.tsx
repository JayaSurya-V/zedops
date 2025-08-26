import React, { useState } from 'react';
import FinalizeQuotationListTable from '@/components/supply-chain/procurements/finalize-quote/FinalizeQuotationListTable';
import AnalyzeQuotation from '@/components/supply-chain/procurements/finalize-quote/AnalyzeQuotation';
import StockListTable from '@/components/supply-chain/inventory/inventory-stocks/StockListTable';

const stats = [
	{ name: 'Total Items', value: '130 items' },
	{ name: 'Total Values', value: '$446,875' },
	{ name: 'Low Stock Items', value: '4 items' },
	{ name: 'Warehouses', value: '3 warehouses' },
];

export function StockListMainContent() {
	return (
		<div className={'mt-3 rounded-lg border bg-gray-100 p-3'}>
			<div className='mb-4 flex items-start justify-between'>
				<div className='ml-3'>
					<div className='text-base font-bold'>Inventory Stats</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						Inventory statistics provide an overview of stock levels, item counts, and warehouse details.
					</div>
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
								<dd className='w-full flex-none text-xl/10 font-medium text-gray-900'>{stat.value}</dd>
							</div>
						))}
					</dl>
				</div>
			</div>
			<StockListTable />
		</div>
	);
}
