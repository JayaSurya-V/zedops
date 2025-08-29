import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LineItemInterface } from '@/interface/procurement/rfq.interface';
import React from 'react';

export function RFQItemsList({ materialItems = [] }: { materialItems?: LineItemInterface[] }) {
	return (
		<div className='overflow-hidden rounded-lg border bg-white'>
			<Table className={'overflow-hidden rounded-lg'}>
				<TableHeader className={''}>
					<TableRow className={'divide-cell text-xs/6 font-bold uppercase'}>
						<TableHead className={'table-head'}>Item Code</TableHead>
						<TableHead className={'table-head'}>Item Name</TableHead>
						<TableHead className={'table-head'}>Brand</TableHead>
						<TableHead className={'table-head'}>Model</TableHead>
						<TableHead className={'table-head'}>Requested Qty</TableHead>
						<TableHead className={'table-head'}>UOM</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{materialItems.map(mat => (
						<TableRow key={mat.material_id} className={'divide-cell'}>
							<TableCell className={'table-cell'}>{mat.item_code}</TableCell>
							<TableCell className={'table-cell'}>{mat.item_name}</TableCell>
							<TableCell className={'table-cell'}>
								{mat.brand || '-'}
							</TableCell>
							<TableCell className={'table-cell'}>{mat.model || '-'}</TableCell>
							<TableCell className={'table-cell'}>
								{mat.request_qty ? mat.request_qty.toLocaleString() : 0}
							</TableCell>
							<TableCell className={'table-cell'}>{mat.uom || '-'}</TableCell>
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
