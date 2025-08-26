import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { router } from '@inertiajs/react';
import { ArrowTopRightOnSquareIcon, PencilSquareIcon } from '@heroicons/react/16/solid';
import { Trash2Icon } from 'lucide-react';
import { DeleteIconDialog } from '@/components/A_shared/DeleteIconDialog';

const TABLE_HEADERS = [
	{ label: 'S. No' },
	{ label: 'Item Code' },
	{ label: 'Item Name' },
	{ label: 'Brand & Model' },
	{ label: 'Specifications' },
	{ label: 'UOM' },
	{ label: 'Dimensions' },
	{ label: 'Color' },
	{ label: 'Size' },
	{ label: 'Unit Price' },
	{ label: 'Actions' },
];

export function MaterialItemTable({ paginatedData }: { paginatedData: any[] }) {
	const handleDeleteMaterialItem = (id: number) => {
		{
			return router.delete(route('material-master.destroy', { id }), {
				onSuccess: () => {
					console.log('Item with ID ${id} deleted successfully.');
					router.visit(route('material-list'));
				},
				onError: (err) => {
					console.log("Failed to delete item with ID ${id}. Please try again later.", err);
				},
				preserveScroll: true,
			});
		}
	};

	return (
		<div className="overflow-x-auto">
			<Table className="min-w-[1200px] border border-gray-200">
				<TableHeader>
					<TableRow className="text-xs/6 font-bold uppercase divide-x divide-gray-200 border-b border-gray-200">
						{TABLE_HEADERS.map((header, idx) => (
							<TableHead
								key={idx}
								className="table-head border-r border-gray-200 bg-gray-50 px-4 py-2"
							>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>

				<TableBody>
					{paginatedData.length === 0 ? (
						<TableRow className="border-b border-gray-200">
							<TableCell
								colSpan={TABLE_HEADERS.length}
								className="py-6 text-center text-gray-500"
							>
								No requests found for the selected filters.
							</TableCell>
						</TableRow>
					) : (
						paginatedData.map((row, index) => (
							<TableRow
								key={row?.id}
								className="divide-x divide-gray-200 border-b border-gray-200"
							>
								<TableCell className="table-cell w-20 px-4 py-2">
									{index + 1}
								</TableCell>

								<TableCell className='table-cell w-36 cursor-pointer font-semibold hover:underline'>
									<div className='flex text-gray-900'>
										<div>{row?.item_code}</div>
										<ArrowTopRightOnSquareIcon className='ml-1 mt-0.5 h-4 w-4' />
									</div>
								</TableCell>

								<TableCell className='table-cell w-56 px-4 py-2 text-sm'>
									{row?.name ?? '-'}
									<div className='mt-1 text-xs'>{row?.description ?? '-'}</div>
								</TableCell>

								<TableCell className='table-cell w-36 px-4 py-2'>
									{row?.brand?.name ?? '-'}
									<div className='mt-1 text-xs'>{row?.model}</div>
								</TableCell>

								<TableCell className='table-cell w-56 px-4 py-2'>
									{row?.specification_desc ?? '-'}
								</TableCell>

								<TableCell className='table-cell px-4 py-2'>{row?.uom?.name ?? '-'}</TableCell>

								<TableCell className='table-cell w-36 px-4 py-2'>
									{row?.dimension_length ?? 0} x {row?.dimension_breadth ?? 0} x{' '}
									{row?.dimension_height ?? 0}
									<div className='mt-1 text-xs'>l x b x h {row?.dimension_unit ?? ''}</div>
								</TableCell>

								<TableCell className='table-cell w-24 px-4 py-2'>{row?.color ?? '-'}</TableCell>

								<TableCell className='table-cell w-24 px-4 py-2'>
									{row?.size ?? 0}
									<div className='mt-1 text-xs'>{row?.size_unit ?? '-'}</div>
								</TableCell>

								<TableCell className='table-cell w-28 px-4 py-2'>
									{row?.unit_price ?? 0}
									<div className='mt-1 text-xs'>{row?.currency?.id ?? '-'}</div>
								</TableCell>

								<TableCell className='mx-auto w-32 cursor-pointer items-center space-x-2 px-4 py-2'>
									<Buttonxs
										label=''
										icon={<PencilSquareIcon className='h-4 w-4' />}
										className='bg-secondary text-primary'
										onClick={() => {
											router.visit(`/material-master/edit/${row?.id}`);
										}}
									/>
									<DeleteIconDialog
										dialogTitle='Delete Material Item'
										dialogDescription='Are you sure you want to delete this sub category? This action cannot be undone.'
										onConfirm={() => handleDeleteMaterialItem(row?.id)}
										children={
											<Buttonxs
												label=''
												icon={<Trash2Icon className='h-4 w-4' />}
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
