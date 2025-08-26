import React from 'react';
import { POItemsList } from '@/components/supply-chain/purchase-orders/POItemsList';
import { POItemsListSummaryTable } from '@/components/supply-chain/purchase-orders/details/POItemsListSummaryTable';

const MATERIALS = [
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
		balEstQty: 450,
		unitPrice: 350,
		totalPrice: 350000,
		orderedQuantity: 500,
		receivedQuantity: 500,
		deliveryStatus: '100% Delivered',
		estimatedDeliveryDate: "10 June 2025",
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
		unitPrice: 600,
		totalPrice: 180000,
		orderedQuantity: 500,
		receivedQuantity: 250,
		deliveryStatus: '50% Delivered',
		estimatedDeliveryDate: "30 July 2025",
	},
	{
		id: 3,
		itemCode: 'EC1000',
		name: 'Electrical Cable - Havells',
		spec: 'Copper Armoured',
		mainCategory: 3,
		subCategory: 301,
		brand: 'havells',
		model: 'Havells 3C 1.5mm',
		uom: 'mts',
		itemType: 'goods',
		balEstQty: 300,
		unitPrice: 50,
		totalPrice: 15000,
		orderedQuantity: 300,
		receivedQuantity: 150,
		deliveryStatus: '50% Delivered',
		estimatedDeliveryDate: "30 July 2025",
	},
	{
		id: 4,
		itemCode: 'PC1002',
		name: 'Fly Ash Bricks - AshTech',
		spec: 'Size 9x4x3 inches',
		mainCategory: 1,
		subCategory: 102,
		brand: 'ashtech',
		model: 'EcoBrick 100',
		itemType: 'goods',
		uom: 'pcs',
		balEstQty: 1000,
		unitPrice: 6,
		totalPrice: 6000,
		orderedQuantity: 2000,
		receivedQuantity: 1200,
		deliveryStatus: '60% Delivered',
		estimatedDeliveryDate: "30 July 2025",
	},
	{
		id: 5,
		itemCode: 'ST1001',
		name: 'Structural Steel Beam - JSW',
		spec: 'ISMB 300',
		mainCategory: 2,
		subCategory: 202,
		brand: 'jsw',
		model: 'ISMB-300',
		itemType: 'goods',
		uom: 'mtrs',
		balEstQty: 75,
		unitPrice: 1200,
		totalPrice: 90000,
		orderedQuantity: 100,
		receivedQuantity: 0,
		deliveryStatus: '0% Delivered',
		estimatedDeliveryDate: "30 July 2025",
	},
];

export function PODetailsMainContent() {
	return (
		<div className='mx-auto mt-3 grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5 p-3'>
			<div className='ml-3'>
				<div className='text-base font-bold'>Line Items</div>
				<div className='mb-4 mt-1 text-sm font-medium text-gray-500'>Items that need to be delivered.</div>
			</div>

			<POItemsListSummaryTable materialItems={MATERIALS} />
		</div>
	);
}
