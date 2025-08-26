import { ChevronDown, ChevronUp } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/16/solid';

export function PODetailsCard({ poDetails = [] }: { poDetails: { name: string; value: string }[] }) {
	const [showDetails, setShowDetails] = useState(true);

	return (
		<div className='mt-3 rounded-lg border bg-gray-100 p-3'>
			<div className='flex items-start justify-between'>
				<div className='pl-2'>
					<div className='text-base font-bold'>PO Details</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						View PO details including ID, requester, due date, and more.
					</div>
				</div>
				<Button variant={'outline'} className={'bg-white'} onClick={() => setShowDetails(prev => !prev)}>
					{showDetails ? 'Hide' : 'Show'}{' '}
					<span>{showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
				</Button>
			</div>

			{showDetails && (
				<div className='mx-auto mt-4 grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5'>
					<div className='bg-white'>
						<dl className='mx-auto grid grid-cols-1 gap-px bg-gray-900/5 sm:grid-cols-2 lg:grid-cols-4'>
							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Purchase Order No</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>PO-101010</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>PO Description</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									PO created from RFQ-101010
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Vendor</dt>
								<dd className='my-1 flex w-full flex-none cursor-pointer text-sm font-medium text-gray-900 underline'>
									Ramco Cements
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Project Name</dt>
								<dd className='my-1 flex w-full flex-none cursor-pointer text-sm font-medium text-gray-900 underline'>
									AIIMS Medical College, Phase II
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Line Items</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>05 Items</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Delivery Location</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									Site A Warehouse, Riyadh SA
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Delivery Terms</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									Site A Warehouse, Riyadh SA
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Payment Terms</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									Site A Warehouse, Riyadh SA
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Remarks</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>-</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Purchase Request No</dt>
								<dd className='my-1 flex w-full flex-none cursor-pointer text-sm font-medium text-gray-900 underline'>
									MR-101010
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>RFQ No</dt>
								<dd className='my-1 flex w-full flex-none cursor-pointer text-sm font-medium text-gray-900 underline'>
									RFQ-101010
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Attachments</dt>
								<dd className='my-1 flex w-full flex-none cursor-pointer text-sm font-medium text-gray-900 underline'>
									2 Files
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</dd>
							</div>
						</dl>
					</div>
				</div>
			)}
		</div>
	);
}
