import React, { useState } from 'react';
import { POFilters } from './POFilters';
import { POTable } from './POTable';
import { PurchaseOrder } from '@/interface/purchase-order.interface';
import { AppPagination } from '@/components/A_shared/AppPagination';

const PAGE_SIZE = 4;

const allPurchaseOrders: PurchaseOrder[] = [
	{
		id: 1,
		po_id: 'PO-1001',
		po_description: '',
		vendor_name: 'ABC Supplies Ltd.',
		project_name: 'Project Alpha',
		total_price: 'INR 1,25,000',
		total_items: '20',
		created_by: 'Ravi Kumar',
		created_at: 'May 20 2025',
		status: 'ordered',
		statusValue: '0',
		updated_at: 'May 20 2025',
	},
	{
		id: 2,
		po_id: 'PO-1002',
		po_description: '',
		vendor_name: 'BuildMate Co.',
		project_name: 'Site B Expansion',
		total_price: 'INR 78,400',
		total_items: '12',
		created_by: 'Meena S',
		created_at: 'May 20 2025',
		status: 'received',
		statusValue: '100%',
		updated_at: 'May 20 2025',
	},
	{
		id: 3,
		po_id: 'PO-1003',
		po_description: '',
		vendor_name: 'ConcreteMart Pvt. Ltd.',
		project_name: 'Warehouse Setup',
		total_price: 'INR 1,58,900',
		total_items: '25',
		created_by: 'Joseph D',
		created_at: 'May 20 2025',
		status: 'received',
		statusValue: '50%',
		updated_at: 'May 20 2025',
	},
	{
		id: 4,
		po_id: 'PO-1004',
		po_description: '',
		vendor_name: 'ConcreteMart Pvt. Ltd.',
		project_name: 'Warehouse Setup',
		total_price: 'INR 1,58,900',
		total_items: '25',
		created_by: 'Joseph D',
		created_at: 'May 20 2025',
		status: 'not-received',
		statusValue: '0',
		updated_at: 'May 20 2025',
	},
	{
		id: 5,
		po_id: 'PO-1005',
		po_description: '',
		vendor_name: 'ConcreteMart Pvt. Ltd.',
		project_name: 'Warehouse Setup',
		total_price: 'INR 1,58,900',
		total_items: '25',
		created_by: 'Joseph D',
		created_at: 'May 20 2025',
		status: 'not-received',
		statusValue: '0',
		updated_at: 'May 20 2025',
	},
];

export default function RecentPOsList() {
	const [page, setPage] = useState(1);
	const [projectValue, setProjectValue] = useState('');
	const [openProject, setOpenProject] = useState(false);

	const filteredData = allPurchaseOrders; // Apply filter logic here if needed
	const paginatedData = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
	const totalPages = Math.ceil(filteredData.length / PAGE_SIZE);

	return (
		<div className='space-y-3'>
			<div className='rounded-lg border bg-white px-4 py-4'>
				<POFilters
					projectValue={projectValue}
					setProjectValue={setProjectValue}
					openProject={openProject}
					setOpenProject={setOpenProject}
				/>
			</div>

			<POTable data={paginatedData} />

			<div className='mt-3 overflow-hidden rounded-lg border bg-white p-3'>
				<AppPagination
					page={page}
					totalPages={totalPages}
					onPageChange={setPage}
					showRange={`Showing ${
						paginatedData.length ? (page - 1) * PAGE_SIZE + 1 : 0
					}-${(page - 1) * PAGE_SIZE + paginatedData.length} of ${filteredData.length}`}
				/>
			</div>
		</div>
	);
}
