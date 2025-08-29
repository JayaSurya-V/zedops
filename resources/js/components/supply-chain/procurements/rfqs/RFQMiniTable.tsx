import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Eye, Trash2 } from 'lucide-react';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import { router } from '@inertiajs/react';

const statusColor = (status: string) => {
	switch (status) {
		case 'sent':
			return 'default';
		case 'pending':
			return 'secondary';
		case 'closed':
			return 'destructive';
		default:
			return 'outline';
	}
};

const data = [
	{
		id: 1,
		rfq_id: 'RFQ-001',
		mr_id: 'MR-001',
		items_count: 5,
		vendors_count: 3,
		due_date: '2023-10-15',
		status: 'sent',
	},
	{
		id: 2,
		rfq_id: 'RFQ-002',
		mr_id: 'MR-002',
		items_count: 10,
		vendors_count: 4,
		due_date: '2023-10-20',
		status: 'pending',
	},
];

interface Props {
	rfqItems?: any[] | null;
}

export function RFQMiniTable({ rfqItems }: Props) {
	return (
		<div className='rounded-lg border bg-white'>
			<Table className='rounded-lg shadow-sm'>
				<TableHeader className={'border-b'}>
					<TableRow className={'divide-cell text-xs/6 font-bold uppercase'}>
						<TableHead className='table-head'>RFQ ID</TableHead>
						<TableHead className='table-head'>MR ID</TableHead>
						<TableHead className='table-head'>Line Items</TableHead>
						<TableHead className='table-head'>Vendors</TableHead>
						<TableHead className='table-head'>Due Date</TableHead>
						<TableHead className='table-head'>Status</TableHead>
						<TableHead className='table-head'>Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{rfqItems?.length === 0 ? (
						<TableRow>
							<TableCell colSpan={7} className='py-8 text-center text-gray-400'>
								No RFQs found.
							</TableCell>
						</TableRow>
					) : (
						rfqItems?.map(rfq => (
							<TableRow key={rfq?.id} className='divide-cell transition-colors'>
								<TableCell className='table-cell font-semibold underline'>{rfq?.rfq_number ?? '-'}</TableCell>
								<TableCell className='table-cell'>{rfq?.material_request_id ?? '-'}</TableCell>
								<TableCell className='table-cell'>{rfq?.line_items_count ?? '-'}</TableCell>
								<TableCell className='table-cell'>{rfq?.vendor_count ?? '-'}</TableCell>
								<TableCell className='table-cell'>{rfq?.due_date ?? '-'}</TableCell>
								<TableCell className='table-cell'>
									<Badge variant={statusColor(rfq?.status)}>
										{rfq?.status.charAt(0).toUpperCase() + rfq?.status.slice(1)}
									</Badge>
								</TableCell>
								<TableCell className='flex pl-4 text-gray-900'>
									<Buttonxs
										label={'View'}
										icon={<Eye size={14} />}
										className='bg-accent text-white'
										onClick={() => router.visit(`/supply-chain/procurements/rfq-details`)}
									/>
									<Buttonxs
										label={'Edit'}
										icon={<PencilSquareIcon className='h-3 w-3' />}
										className='ml-2 bg-primary text-white'
										onClick={() => router.visit(`/supply-chain/procurements/edit-rfq?rfq_id=${rfq.id}`)}
									/>
									<Buttonxs
										label={'Delete'}
										icon={<TrashIcon className='h-3 w-3' />}
										className='ml-2 bg-destructive text-white'
										onClick={() => alert(`Delete RFQ ${rfq.rfq_id}`)}
									/>
								</TableCell>
							</TableRow>
						))
					)}
				</TableBody>
			</Table>
		</div>
	);
}
