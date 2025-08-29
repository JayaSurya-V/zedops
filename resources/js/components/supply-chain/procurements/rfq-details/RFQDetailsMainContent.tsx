import React, { useState } from 'react';
import { RFQEmailPreview } from '@/components/supply-chain/procurements/rfq-details/RFQEmailPreview';
import DrawerWrapperRightMd from '@/components/A_shared/DrawerWrapperRightMd';
import { RFQItemsList } from '@/components/supply-chain/procurements/rfq-details/RFQItemsList';
import { RFQVendorsListTable } from '@/components/supply-chain/procurements/rfq-details/RFQVendorsListTable';
import { RFQInterface } from '@/interface/procurement/rfq.interface';

const MATERIALS = [
	{
		id: 1,
		itemCode: 'PC1000',
		name: 'Portland Cement - UltraTech',
		spec: 'General construction cement',
		inStock: 1000,
		mainCategory: 1,
		subCategory: 101,
		brand: 'ultratech',
		model: 'OPC 43 Grade',
		itemType: 'goods',
		balEstQty: 450,
	},
	{
		id: 2,
		itemCode: 'PC1001',
		name: 'TMT Bar 16mm - Tata',
		spec: 'Thermo-Mechanically Treated bars',
		inStock: 300,
		mainCategory: 2,
		subCategory: 201,
		brand: 'tata',
		model: 'TMT 500D',
		itemType: 'goods',
		balEstQty: 123,
	},
	{
		id: 3,
		itemCode: 'EC1000',
		name: 'Electrical Cable - Havells',
		spec: 'Copper Armoured',
		inStock: 500,
		mainCategory: 3,
		subCategory: 301,
		brand: 'havells',
		model: 'Havells 3C 1.5mm',
		itemType: 'goods',
		balEstQty: 300,
	},
];

export function RFQDetailsMainContent({ rfqData }: { rfqData: RFQInterface | null }) {
	const [openSendMailDrawer, setOpenSendMailDrawer] = useState(false);
	const [selectedVendor, setSelectedVendor] = useState<string | null>(null);

	return (
		<div className={'mt-4'}>
			<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5'>
				<div className='bg-gray-100 p-3'>
					<div className='ml-3'>
						<div className={'text-base font-bold'}>Items Request for Quote</div>
						<div className={'mb-3 mt-1 text-sm font-medium text-gray-500'}>
							Items that need to request quotes for from vendors.
						</div>
					</div>

					<RFQItemsList materialItems={rfqData?.line_items ?? []} />
				</div>
			</div>

			<div className='mx-auto mt-3 grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5'>
				<div className='bg-gray-100 p-3'>
					<div className='ml-3'>
						<div className={'text-base font-bold'}>Send Quote to Vendors</div>
						<div className={'mb-3 mt-1 text-sm font-medium text-gray-500'}>
							Send the RFQ to vendors to collect quotations for the above requested items.
						</div>
					</div>

					<RFQVendorsListTable
						selectedVendor={rfqData?.rfq_vendors ?? []}
						onSelectVendor={id => {
							setSelectedVendor(id);
							setOpenSendMailDrawer(true);
						}}
					/>
				</div>
			</div>

			<DrawerWrapperRightMd
				open={openSendMailDrawer}
				setOpen={setOpenSendMailDrawer}
				title='Send RFQ Mail'
				children={<RFQEmailPreview />}
			/>
		</div>
	);
}
