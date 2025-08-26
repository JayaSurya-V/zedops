import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import React from 'react';

export function POItemsList({ materialItems = [] }: { materialItems?: any[] }) {
	return (
		<div className='overflow-hidden rounded-lg border bg-white'>
			<Table className={'overflow-hidden rounded-lg'}>
				<TableHeader className={''}>
					<TableRow className={'divide-cell text-xs/6 font-bold uppercase'}>
						<TableHead className={'table-head'}>Item Code</TableHead>
						<TableHead className={'table-head'}>Item Name</TableHead>
						<TableHead className={'table-head'}>Brand</TableHead>
						<TableHead className={'table-head'}>Model</TableHead>
						<TableHead className={'table-head'}>Qty</TableHead>
						<TableHead className={'table-head'}>UOM</TableHead>
						<TableHead className={'table-head'}>Unit Price</TableHead>
						<TableHead className={'table-head'}>Total Price</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{materialItems.map(mat => (
						<TableRow key={mat.id} className={'divide-cell'}>
							<TableCell className={'table-cell'}>{mat.itemCode}</TableCell>
							<TableCell className={'table-cell'}>{mat.name}</TableCell>
							<TableCell className={'table-cell'}>
								-
							</TableCell>
							<TableCell className={'table-cell'}>{mat.model || '-'}</TableCell>
							<TableCell className={'table-cell'}>
								{mat.inStock ? mat.inStock.toLocaleString() : 0}
							</TableCell>
							<TableCell className={'table-cell'}>{mat.uom}</TableCell>
							<TableCell className={'table-cell'}>${mat.unitPrice || '-'}</TableCell>
							<TableCell className={'table-cell'}>${mat.totalPrice || '-'}</TableCell>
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
