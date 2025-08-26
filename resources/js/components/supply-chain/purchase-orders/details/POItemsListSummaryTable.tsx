import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { ArrowDownIcon, CheckIcon, XIcon } from 'lucide-react';

export function POItemsListSummaryTable({materialItems = []}: { materialItems?: any[] }) {

	const getDeliveryBadgeVariant = (status: string) => {
		if (status.startsWith('0')) return 'destructive';
		if (status.startsWith('100')) return 'default';
		return 'secondary';
	};

	const getReceivedQtyContent = (ordered: number, received: number) => {
		if (received === 0) {
			return (
				<span className='flex items-center gap-1 text-destructive font-semibold'>
					<XIcon className='h-4 w-4' /> &nbsp;{received.toLocaleString()}
				</span>
			);
		}
		if (received === ordered) {
			return (
				<span className='flex items-center gap-1 text-emerald-600 font-semibold'>
					<CheckIcon className='h-4 w-4' /> &nbsp;{received.toLocaleString()}
				</span>
			);
		}
		if (received < ordered) {
			return (
				<span className='flex items-center gap-1 text-gray-600 font-semibold'>
					<ArrowDownIcon className='h-4 w-4' /> &nbsp;{received.toLocaleString()}
				</span>
			);
		}
		return received.toLocaleString();
	};

	return (
		<div className='overflow-hidden rounded-lg border bg-white'>
			<Table className='overflow-hidden rounded-lg'>
				<TableHeader>
					<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
						<TableHead className='table-head'>Item Code</TableHead>
						<TableHead className='table-head'>Item Name</TableHead>
						<TableHead className='table-head'>Brand</TableHead>
						<TableHead className='table-head'>Model</TableHead>
						<TableHead className='table-head'>Ordered Qty</TableHead>
						<TableHead className='table-head'>Received Qty</TableHead>
						<TableHead className='table-head'>UOM</TableHead>
						<TableHead className='table-head'>Est. Delivery Date</TableHead>
						<TableHead className='table-head'>Delivery Status</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{materialItems.map(mat => (
						<TableRow key={mat.id} className='divide-cell'>
							<TableCell className='table-cell'>{mat.itemCode}</TableCell>
							<TableCell className='table-cell'>{mat.name}</TableCell>
							<TableCell className='table-cell'>
								-
							</TableCell>
							<TableCell className='table-cell'>{mat.model || '-'}</TableCell>
							<TableCell className='table-cell'>
								{mat.orderedQuantity?.toLocaleString() || 0}
							</TableCell>
							<TableCell className='table-cell'>
								{getReceivedQtyContent(mat.orderedQuantity, mat.receivedQuantity)}
							</TableCell>
							<TableCell className='table-cell'>{mat.uom}</TableCell>
							<TableCell className='table-cell'>{mat.estimatedDeliveryDate}</TableCell>
							<TableCell className='table-cell'>
								<Badge variant={getDeliveryBadgeVariant(mat.deliveryStatus)}>
									{mat.deliveryStatus}
								</Badge>
							</TableCell>
						</TableRow>
					))}
					{materialItems.length === 0 && (
						<TableRow>
							<TableCell colSpan={9} className='py-6 text-center text-muted-foreground'>
								No materials found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
