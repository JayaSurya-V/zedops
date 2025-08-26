import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import React from 'react';
import { MaterialRequestInterface } from '@/interface/request/material-request.interface';
import { Badge } from '@/components/ui/badge';

interface Prop {
	request?: MaterialRequestInterface | null;
	requestID?: string;
}

export const MRDetailsItemListTable: React.FC<Prop> = ({ request, requestID }) => {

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
		<>
			<div className='rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-2'>
						<div className='text-base font-bold'>Requested Line Items</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>Line items that are requested.</div>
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
							</TableRow>
						</TableHeader>
						<TableBody>
							{request?.items?.map((item, index) => (
								<TableRow key={item.id} className='divide-cell'>
									<TableCell className='table-cell'>{item?.code}</TableCell>
									<TableCell className='table-cell'>
										{item?.name ?? "-"}
										<div className='mt-1 text-xs'>{item?.description ?? "-"}</div>
									</TableCell>
									<TableCell className='table-cell'>{item?.specification_desc ?? "-"}</TableCell>
									<TableCell className='table-cell'>
										{item?.brand?.name ?? "-"}
										<div className='mt-1 text-xs'>{item.model ?? "-"}</div>
									</TableCell>
									<TableCell className='table-cell text-center'>
										<div className='font-bold text-gray-900'>{item?.required_qty ?? "-"}</div>
										<div className='mt-1 text-xs'>{item?.uom?.name ?? "-"}</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</div>

			<div className='rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-2 space-y-1'>
						<div className='mb-2'>
							<Badge>In Stock Items</Badge>
						</div>
						<div className='text-base font-bold'>Transferring Line Items</div>
						<div className='text-sm font-medium text-gray-500'>
							Based on the above line items, in stock items will be requested to inventory.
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
								<TableHead className='table-head text-center'>Quantity</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{request?.line_items?.transfer_requests?.map((item, index) => (
								<TableRow key={item.id} className='divide-cell'>
									<TableCell className='table-cell'>{item?.code}</TableCell>
									<TableCell className='table-cell'>
										{item?.name ?? "-"}
										<div className='mt-1 text-xs'>{item?.description ?? "-"}</div>
									</TableCell>
									<TableCell className='table-cell'>{item?.specifications ?? "-"}</TableCell>
									<TableCell className='table-cell'>
										{item.brand ?? "-"}
										<div className='mt-1 text-xs'>{item.model ?? "-"}</div>
									</TableCell>
									<TableCell className='table-cell text-center'>
										<div className='font-bold text-gray-900'>{item?.requested_quantity ?? "-"}</div>
										<div className='mt-1 text-xs'>{item?.uom ?? "-"}</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</div>


			<div className='rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-2 space-y-1'>
						<div className='mb-2'>
							<Badge variant={'destructive'}>Out Stock Items</Badge>
						</div>
						<div className='text-base font-bold'>Purchasing Line Items</div>
						<div className='text-sm font-medium text-gray-500'>
							Based on the above line items, out stock items will be requested to purchase department.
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
								<TableHead className='table-head text-center'>Quantity</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{request?.line_items?.purchase_requests?.map((item, index) => (
								<TableRow key={item.id} className='divide-cell'>
									<TableCell className='table-cell'>{item?.code}</TableCell>
									<TableCell className='table-cell'>
										{item?.name}
										<div className='mt-1 text-xs'>{item?.description}</div>
									</TableCell>
									<TableCell className='table-cell'>{item?.specifications}</TableCell>
									<TableCell className='table-cell'>
										{item.brand}
										<div className='mt-1 text-xs'>{item.model}</div>
									</TableCell>
									<TableCell className='table-cell text-center'>
										<div className='font-bold text-gray-900'>{item?.requested_quantity}</div>
										<div className='mt-1 text-xs'>{item?.uom}</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</div>
		</>
	);
};
