import React from 'react';
import { POItemsListLogTable } from '@/components/supply-chain/purchase-orders/details/POItemsListLogTable';

const LOGS_TABLE_LINE_ITEM_1 = [
	{
		id: 1,
		itemCode: 'PC1000',
		name: 'Portland Cement - UltraTech',
		spec: 'General construction cement',
		mainCategory: 1,
		subCategory: 101,
		brand: 'ultratech',
		model: 'OPC 43 Grade',
		itemType: 'goods',
		uom: 'kgs',
		orderedQuantity: 500,
		receivedQuantity: 500,
		acceptedQuantity: 500,
		rejectedQuantity: 500,
		deliveryDate: '11 July 2024, 11:45 AM',
		acceptedBy: 'Ajay',
		rejectReason: '',
		acceptedLocation: 'Site A Warehouse, Riyadh'
	},
	{
		id: 2,
		itemCode: 'PC1001',
		name: 'TMT Bar 16mm - Tata',
		spec: 'Thermo-Mechanically Treated bars',
		mainCategory: 2,
		subCategory: 201,
		brand: 'tata',
		model: 'TMT 500D',
		itemType: 'goods',
		uom: 'nos',
		balEstQty: 123,
		orderedQuantity: 500,
		receivedQuantity: 250,
		acceptedQuantity: 500,
		rejectedQuantity: 500,
		deliveryDate: '11 July 2024, 11:45 AM',
		acceptedBy: 'Ajay',
		rejectReason: '',
		acceptedLocation: 'Site A Warehouse, Riyadh'
	},
]

export function LineItemStatusMainContent() {
	return (
		<>
			<>
				<div className='ml-3 mt-10 mb-8'>
					<div className='text-base font-bold'>
						Line Items Delivery Logs
					</div>
					<div className='mb-4 mt-1 text-sm font-medium text-gray-500'>
						Each list of delivery log for all the line items
					</div>
				</div>

				<div className='mx-auto mt-5 grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5 p-3'>
					<div className='ml-3 my-1'>
						<div className='text-base font-bold'>Line Item 1 - PC1000 - Portland Cement </div>
						<div className='mb-4 mt-1 text-sm font-medium text-gray-500'>
							UltraTech - OPC 43 Grade - General construction cement
						</div>
					</div>

					<POItemsListLogTable materialItems={LOGS_TABLE_LINE_ITEM_1} />
				</div>

				<div className='mx-auto mt-5 grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5 p-3'>
					<div className='ml-3 my-1'>
						<div className='text-base font-bold'>Line Item 2 - PC1001 - TMT Bar 16mm</div>
						<div className='mb-4 mt-1 text-sm font-medium text-gray-500'>
							UltraTech - OPC 43 Grade - General construction cement
						</div>
					</div>

					<POItemsListLogTable materialItems={LOGS_TABLE_LINE_ITEM_1} />
				</div>

				<div className='mx-auto mt-5 grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5 p-3'>
					<div className='ml-3 my-1'>
						<div className='text-base font-bold'>Line Item 3 - PC1002 - Electrical Cable - Havells</div>
						<div className='mb-4 mt-1 text-sm font-medium text-gray-500'>
							UltraTech - OPC 43 Grade - General construction cement
						</div>
					</div>

					<POItemsListLogTable materialItems={LOGS_TABLE_LINE_ITEM_1} />
				</div>
			</>
		</>
	);
}
