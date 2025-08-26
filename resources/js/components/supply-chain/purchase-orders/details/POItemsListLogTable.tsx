import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import React from 'react';

export function POItemsListLogTable({ materialItems = [] }: { materialItems?: any[] }) {
	return (
		<div className='overflow-hidden rounded-lg border bg-white'>
			<Table className='overflow-hidden rounded-lg'>
				<TableHeader>
					<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
						<TableHead className='table-head'>Delivered Date</TableHead>
						<TableHead className='table-head'>Accepted By</TableHead>
						<TableHead className='table-head'>Accepted Location</TableHead>
						<TableHead className='table-head'>Ordered Qty</TableHead>
						<TableHead className='table-head'>Received Qty</TableHead>
						<TableHead className='table-head'>Accepted Qty</TableHead>
						<TableHead className='table-head'>Rejected Qty</TableHead>
						<TableHead className='table-head'>Rejected Reason</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{materialItems.map(mat => (
						<TableRow key={mat.id} className='divide-cell'>
							<TableCell className='table-cell'>{mat.deliveryDate}</TableCell>
							<TableCell className='table-cell'>{mat.acceptedBy}</TableCell>
							<TableCell className='table-cell'>{mat.acceptedLocation}</TableCell>
							<TableCell className='table-cell'>
								{mat.orderedQuantity?.toLocaleString() || 0} {mat.uom}
							</TableCell>
							<TableCell className='table-cell'>
								{mat.receivedQuantity?.toLocaleString() || 0} {mat.uom}
							</TableCell>
							<TableCell className='table-cell'>
								<div className='text-emerald-700'>
									{mat.acceptedQuantity?.toLocaleString() || 0} {mat.uom}
								</div>
							</TableCell>
							<TableCell className='table-cell'>
								<div className='text-destructive'>
								{mat.rejectedQuantity?.toLocaleString() || 0} {mat.uom}
								</div>
							</TableCell>
							<TableCell className='table-cell'>{!!mat.rejectReason ? mat.rejectReason : '-'}</TableCell>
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
