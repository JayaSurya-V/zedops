import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { router } from '@inertiajs/react';
import { PurchaseOrder } from '@/interface/purchase-order.interface';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/16/solid';

interface POTableProps {
	data: PurchaseOrder[];
}

const TABLE_HEADERS: { key: keyof PurchaseOrder | 'actions'; label: string }[] = [
	{ key: 'po_id', label: 'PO ID' },
	{ key: 'vendor_name', label: 'Vendor Name' },
	{ key: 'project_name', label: 'Project Name' },
	{ key: 'total_price', label: 'Total Price' },
	{ key: 'total_items', label: 'Items' },
	{ key: 'created_by', label: 'Created By' },
	{ key: 'created_at', label: 'Created At' },
	{ key: 'status', label: 'Status' },
];

export const POTable: React.FC<POTableProps> = ({ data }) => {
	return (
		<div className='rounded-md border bg-white'>
			<Table>
				<TableHeader className=''>
					<TableRow className='divide-cell disable-table-row-hover text-xs/6 font-bold uppercase'>
						{TABLE_HEADERS.map(header => (
							<TableHead className='table-head' key={String(header.key)}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{data.map((po, index) => (
						<TableRow key={index} className={'divide-cell disable-table-row-hover'}>
							<TableCell
								className='cursor-pointer pl-4 font-medium text-gray-900 underline'
								onClick={() => {
									router.get('/settings/purchase-order/detail');
								}}
							>
								<div className='flex'>
									{po.po_id}
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</div>
							</TableCell>
							<TableCell className='table-cell'>{po.vendor_name}</TableCell>
							<TableCell className='table-cell'>{po.project_name}</TableCell>
							<TableCell className='table-cell'>{po.total_price}</TableCell>
							<TableCell className='table-cell'>{po.total_items}</TableCell>
							<TableCell className='table-cell'>{po.created_by}</TableCell>
							<TableCell className='table-cell'>{po.created_at}</TableCell>
							<TableCell className='table-cell capitalize'>
								{(po.status === 'received' && po.statusValue === '100%') && <Badge variant={'default'}>{po.statusValue}&nbsp;{po.status}</Badge>}
								{(po.status === 'received' && po.statusValue === '50%') && <Badge variant={'outline'}>{po.statusValue}&nbsp;{po.status}</Badge>}
								{po.status === 'ordered' && <Badge variant={'secondary'}>{po.status}</Badge>}
								{po.status === 'not-received' && <Badge variant={'destructive'}>{po.status}</Badge>}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
};
