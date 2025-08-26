import { router } from '@inertiajs/react';
import { Button } from '@/components/ui';
import { Plus } from 'lucide-react';
import { AppPagination } from '@/components/A_shared/AppPagination';
import React, { useMemo, useState } from 'react';
import { WorkflowTemplateTable } from '@/components/supply-chain/workflow/template/WorkflowTemplateTable';

const STATIC_REQUESTS = [
	{
		id: 1,
		workflow_id: 'WF-001',
		workflow_name: "Material Request Approval Flow",
		workflow_description: "Workflow to manage material request approvals",
		tool: 'Material Request',
		assigned_project: 2,
		modified_by: "AK",
		modified_at: "2024-07-20"
	},
	{
		id: 2,
		workflow_id: 'WF-002',
		workflow_name: "Transfer Request Approval Flow",
		workflow_description: "Workflow to manage TR approval process",
		tool: 'Transfer Request',
		assigned_project: 3,
		modified_by: "Priya",
		modified_at: "2024-07-18"
	},
	{
		id: 3,
		workflow_id: 'WF-003',
		workflow_name: "Purchase Request Approval Flow",
		workflow_description: "Workflow to manage PR approval process",
		tool: 'Purchase Request',
		assigned_project: 1,
		modified_by: "Rahul",
		modified_at: "2024-07-19"
	},
	{
		id: 4,
		workflow_id: 'WF-004',
		workflow_name: "Purchase Order Approval Flow",
		workflow_description: "Workflow to manage PO approval process",
		tool: 'Purchase Order',
		assigned_project:0,
		modified_by: "Rahul",
		modified_at: "2024-07-19"
	}
];

const PAGE_SIZE = 2;

export function WorkflowTemplateList() {
	const [page, setPage] = useState(1);

	const totalPages = Math.ceil(STATIC_REQUESTS.length / PAGE_SIZE) || 1;
	const paginatedData = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return STATIC_REQUESTS.slice(start, start + PAGE_SIZE);
	}, [STATIC_REQUESTS, page]);

	return (
		<div className={'rounded-lg border bg-gray-100 p-3'}>
			<div className='mb-4 flex items-start justify-between'>
				<div className='ml-3'>
					<div className='text-base font-bold'>Workflow Template</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						Here you can manage your workflow template efficiently.
					</div>
				</div>

				<Button
					className={'my-auto'}
					onClick={() => {
						router.visit('/workflow/template/create');
					}}
				>
					<Plus size={14} />
					Workflow Template
				</Button>
			</div>

			<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden'>
				<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
					<WorkflowTemplateTable paginatedData={paginatedData} />
				</div>

				<div className='mt-3 overflow-hidden rounded-lg border bg-white p-3'>
					<AppPagination
						page={page}
						totalPages={totalPages}
						onPageChange={setPage}
						showRange={`Showing ${
							paginatedData.length ? (page - 1) * PAGE_SIZE + 1 : 0
						}-${(page - 1) * PAGE_SIZE + paginatedData.length} of ${STATIC_REQUESTS.length}`}
					/>
				</div>
			</div>
		</div>
	);
}
