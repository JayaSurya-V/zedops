import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Eye, Trash2Icon } from 'lucide-react';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/16/solid';
import { router } from '@inertiajs/react';
import moment from 'moment';
import { DeleteIconDialog } from '@/components/A_shared/DeleteIconDialog';
import { Toast } from '@/utils/toast';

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

export function RFQTable({ paginatedData = [], fetchRFQList = {} }: { paginatedData: any[], fetchRFQList: any }) {
	const handleDeleteRFQ = (id: number) => {
		router.delete(route('rfqs.delete', id), {
			onSuccess: () => {
				Toast.success('RFQ deleted successfully.');
				fetchRFQList();
			},
			onError: () => {
				Toast.error('Failed to delete rfq');
			},
			onFinish: () => {
				Toast.success('RFQ deleted successfully.');
			},
		});
	};

	return (
		<div className='overflow-hidden rounded-lg bg-white'>
			<Table className='rounded-lg shadow-sm'>
				<TableHeader className={''}>
					<TableRow className={'divide-cell text-xs/6 font-bold uppercase'}>
						<TableHead className='table-head'>RFQ ID</TableHead>
						<TableHead className='table-head'>MR ID</TableHead>
						<TableHead className='table-head'>Project Name</TableHead>
						<TableHead className='table-head'>Requested Items</TableHead>
						<TableHead className='table-head'>Vendors</TableHead>
						<TableHead className='table-head'>Due Date</TableHead>
						<TableHead className='table-head'>Status</TableHead>
						<TableHead className='table-head'>Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{paginatedData?.length === 0 ? (
						<TableRow className={'divide-cell'}>
							<TableCell colSpan={7} className='py-8 text-center text-gray-400'>
								No RFQs found.
							</TableCell>
						</TableRow>
					) : (
						paginatedData?.map(rfq => (
							<TableRow key={rfq.id} className='divide-cell transition-colors'>
								<TableCell className='flex cursor-pointer pl-4 font-semibold text-gray-900'>
									{rfq?.rfq_id ?? '-'}
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</TableCell>
								<TableCell className='table-cell'>{rfq?.mr_id ?? '-'}</TableCell>
								<TableCell className='table-cell'>{rfq?.project_name ?? '-'}</TableCell>
								<TableCell className='table-cell'>{rfq?.requested_items ?? '-'} items</TableCell>
								<TableCell className='table-cell'>{rfq?.vendor_count ?? '-'}</TableCell>
								<TableCell className='table-cell'>{!!rfq?.due_date ? moment(rfq?.due_date).format("DD MMM, YYYY • MM:HH a") : '-'}</TableCell>
								<TableCell className='table-cell'>
									{/* <Badge variant={statusColor(rfq?.status)}>
										{rfq?.status.charAt(0).toUpperCase() + rfq?.status.slice(1)}
									</Badge> */}
								</TableCell>
								<TableCell className='m-auto flex cursor-pointer items-center space-x-2'>
									<Buttonxs
										label={'View'}
										icon={<Eye className={'h-4 w-4'} />}
										className='bg-secondary text-primary'
										onClick={() => {
											router.visit(`/supply-chain/procurements/rfq-details?request_id=${rfq.pr_id}&rfq_id=${rfq.id}`);
										}}
									/>
									<Buttonxs
										label={'Edit'}
										icon={<PencilSquareIcon className={'h-4 w-4'} />}
										className='bg-secondary text-primary'
										onClick={() => {
											router.visit(`/supply-chain/procurements/edit-rfq?purchase_request_id=${rfq.pr_id}&rfq_id=${rfq.rfq_id}`);
										}}
									/>
									<DeleteIconDialog
										dialogTitle='Delete Purchase Item'
										dialogDescription='Are you sure you want to delete this sub category? This action cannot be undone.'
										onConfirm={() => handleDeleteRFQ(rfq?.id)}
										children={
											<Buttonxs
												label={'Delete'}
												icon={<Trash2Icon className={'h-4 w-4'} />}
												className='bg-secondary text-primary'
											/>
										}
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
