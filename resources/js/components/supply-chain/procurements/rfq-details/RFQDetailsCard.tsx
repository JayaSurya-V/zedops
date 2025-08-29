import { ChevronDown, ChevronUp } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/16/solid';
import { RFQInterface } from '@/interface/procurement/rfq.interface';

export function RFQDetailsCard({ request, rfqData }: { request: any; rfqData: RFQInterface | null }) {
	const [showDetails, setShowDetails] = useState(true);

	return (
		<div className='mt-3 rounded-lg border bg-gray-100 p-3'>
			<div className='flex items-start justify-between'>
				<div className='pl-2'>
					<div className='text-base font-bold'>RFQ Details</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						View RFQ details including ID, requester, due date, and more.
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
								<dt className='text-sm/6 font-medium text-gray-500'>RFQ No</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{rfqData?.rfq_id}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Project Name</dt>
								<dd className='my-1 flex w-full flex-none cursor-pointer text-sm font-medium text-gray-900 underline'>
									{rfqData?.project_name ?? ''}
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Requester</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{rfqData?.request_by ?? ''}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>RFQ Created Date</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{rfqData?.rfq_created_at ?? ''}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Purchase Request No</dt>
								<dd className='my-1 flex w-full flex-none cursor-pointer text-sm font-medium text-gray-900 underline'>
									{rfqData?.pr_id ?? ''}
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Purchase Request Date</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{rfqData?.pr_date ?? ''}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Due Date</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{rfqData?.due_date ?? ''}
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
