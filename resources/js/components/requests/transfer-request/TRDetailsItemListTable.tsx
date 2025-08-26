import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import React from 'react';
import { TransferRequestInterface, TransferRequestItemInterface } from '@/interface/request/transfer-request.interface';

interface Prop {
	request?: TransferRequestInterface | null;
	requestID?: string;
}

export const TRDetailsItemListTable: React.FC<Prop> = ({ request, requestID }) => {
	const getDeliveryBadgeVariant = (status: string) => {
		if (status.startsWith('0')) return 'destructive';
		if (status.startsWith('100')) return 'default';
		return 'secondary';
	};

	const getReceivedQtyContent = (ordered: number, received: number) => {
		if (received === 0) {
			return (
				<div className='flex items-center justify-center gap-1 font-bold text-destructive'>
					{/*<XIcon className='h-4 w-4' />*/}
					{received.toLocaleString()}
				</div>
			);
		}
		if (received === ordered) {
			return (
				<div className='flex items-center justify-center gap-1 font-bold text-emerald-600'>
					{/*<CheckIcon className='h-4 w-4' />*/}
					{received.toLocaleString()}
				</div>
			);
		}
		if (received < ordered) {
			return (
				<div className='flex items-center justify-center gap-1 font-bold text-gray-600'>
					{/*<ArrowDownIcon className='h-4 w-4' />*/}
					{received.toLocaleString()}
				</div>
			);
		}
		return received.toLocaleString();
	};

	return (
		<div className='rounded-lg border bg-gray-100 p-3'>
			<div className='mb-4 flex items-start justify-between'>
				<div className='ml-2'>
					<div className='text-base font-bold'>Line Items Status</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						Line items that are requested to be transferred.
					</div>
				</div>
			</div>
			<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
				<Table>
					<TableHeader className='bg-white'>
						<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
							<TableHead className='table-head'>Item Code</TableHead>
							<TableHead className='table-head'>Item Name</TableHead>
							<TableHead className='table-head'>Specifications</TableHead>
							<TableHead className='table-head'>Brand & Model</TableHead>
							<TableHead className='table-head text-center'>Requested Qty</TableHead>
							<TableHead className='table-head text-center'>Approved Qty</TableHead>
							<TableHead className='table-head text-center'>Delivered Qty</TableHead>
							<TableHead className='table-head text-center'>Status</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{request?.items?.map((item, index) => (
							<TableRow key={item.id} className='divide-cell'>
								<TableCell className='table-cell'>{item?.code}</TableCell>
								<TableCell className='table-cell'>
									{item?.name}
									<div className='mt-1 text-xs'>{item?.description}</div>
								</TableCell>
								<TableCell className='table-cell'>
									{item?.specification_desc}
								</TableCell>
								<TableCell className='table-cell'>
									{item?.brand?.name}
									<div className='mt-1 text-xs'>{item.model}</div>
								</TableCell>
								<TableCell className='table-cell text-center'>
									<div className='font-bold text-gray-900'>{item?.required_qty}</div>
									<div className='mt-1 text-xs'>{item?.uom?.name}</div>
								</TableCell>
								<TableCell className='table-cell text-center'>
									<div className='font-bold text-gray-900'>{item.approved_quantity ?? '-'}</div>
									<div className='mt-1 text-xs'>{item?.uom?.name}</div>
								</TableCell>
								<TableCell className='table-cell text-center'>
									<div className='font-bold text-gray-900'>{item.delivered_quantity ?? '-'}</div>
									<div className='mt-1 text-xs'>{item?.uom?.name}</div>
								</TableCell>
								<TableCell className='table-cell text-center'>
									{item?.status_value  ?? '-'}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
		</div>
	);
}
