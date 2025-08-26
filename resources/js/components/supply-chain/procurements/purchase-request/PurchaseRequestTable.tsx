import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, Eye, Plus } from 'lucide-react';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { RFQMiniTable } from '@/components/supply-chain/procurements/rfqs/RFQMiniTable';
import { router } from '@inertiajs/react';
import { PurchaseRequestInterface } from '@/interface/request/purchase-request.interface';
import moment from 'moment/moment';
import { getPriorityBadge } from '@/lib/priorityUtils';

const TABLE_HEADERS = [
	{ label: 'Purchase Request ID' },
	{ label: 'Project Name' },
	{ label: 'Requester' },
	{ label: 'Requested Items' },
	{ label: 'Priority' },
	{ label: 'Status' },
	{ label: 'Modified At' },
	{ label: 'Actions' },
];

interface Props {
	paginatedData: PurchaseRequestInterface[];
}

export function PurchaseRequestTable({ paginatedData }: Props) {
	const [expanded, setExpanded] = useState<number | null>(null);

	const getStatusBadge = (status?: string) => {
		if (!status) return <Badge variant='secondary'>-</Badge>;
		switch (status.toLowerCase()) {
			case 'draft':
				return <Badge variant='secondary'>Draft</Badge>;
			case 'pending':
				return <Badge variant='default'>Pending</Badge>;
			case 'approved':
				return (
					<Badge variant='default' className={'bg-accent'}>
						Approved
					</Badge>
				);
			case 'rejected':
				return <Badge variant='destructive'>Rejected</Badge>;
			case 'completed':
				return <Badge variant='outline'>Completed</Badge>;
			default:
				return <Badge variant='secondary'>{status}</Badge>;
		}
	};

	return (
		<Table>
			<TableHeader className={''}>
				<TableRow className={'divide-cell text-xs/6 font-bold uppercase'}>
					{TABLE_HEADERS.map((header, idx) => (
						<TableHead key={idx} className={'table-head'}>
							{header.label}
						</TableHead>
					))}
				</TableRow>
			</TableHeader>
			<TableBody>
				{paginatedData.length === 0 ? (
					<TableRow className={'divide-cell'}>
						<TableCell colSpan={TABLE_HEADERS.length} className='py-6 text-center text-gray-500'>
							No requests found for the selected filters.
						</TableCell>
					</TableRow>
				) : (
					paginatedData.map((row, index) => (
						<React.Fragment key={row.id}>
							<TableRow className={'divide-cell'}>
								<TableCell
									className='flex cursor-pointer pl-4 font-semibold text-gray-900'
									onClick={() => setExpanded(expanded === row.id ? null : row.id)}
								>
									{expanded === row.id ? (
										<ChevronUp size={16} className={'mr-3 pt-0.5 font-semibold'} />
									) : (
										<ChevronDown size={16} className={'mr-3 pt-0.5 font-semibold'} />
									)}
									{row.request_id}
								</TableCell>
								<TableCell className='table-cell'>{row.project_name ?? '-'}</TableCell>
								<TableCell className='table-cell'>{row.created_by} (Project Manager)</TableCell>
								<TableCell className='table-cell'>{row.items.length} items</TableCell>
								<TableCell className='table-cell'>
									{getPriorityBadge(row.priority)}
								</TableCell>
								<TableCell className='table-cell'>
									{getStatusBadge(row.status)}
								</TableCell>
								<TableCell className='table-cell'>{moment(row.updated_at).format("MMM DD, YYYY • MM:SS a") ?? '-'}</TableCell>
								<TableCell className='m-auto flex cursor-pointer items-center space-x-2'>
									<Buttonxs
										label={'View'}
										icon={<Eye className={'h-4 w-4'} />}
										className='bg-secondary text-primary'
										onClick={() => {
											router.visit(`/supply-chain/procurements/purchase-request/${row.id}`);
										}}
									/>
									<Buttonxs
										label={'Create RFQ'}
										icon={<Plus size={14} />}
										className='bg-primary text-white'
										onClick={() => {
											router.visit(`/supply-chain/procurements/create-rfq?purchase_request_id=${row.id}`);
										}}
									/>
								</TableCell>
							</TableRow>
							{expanded === row?.id && (
								<TableRow>
									<TableCell colSpan={TABLE_HEADERS.length} className='bg-white px-12'>
										<div className='rounded-md border bg-gray-100 p-3'>
											<div className='mb-3 ml-2 font-medium'>
												RFQs from{' '}
												<strong className={'font-semibold underline'}>{row?.request_id}</strong>
											</div>
											<RFQMiniTable rfqItems={row?.rfq_items} />
										</div>
									</TableCell>
								</TableRow>
							)}
						</React.Fragment>
					))
				)}
			</TableBody>
		</Table>
	);
}
