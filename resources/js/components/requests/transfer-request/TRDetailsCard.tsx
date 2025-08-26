import { Button } from '@/components/ui';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/16/solid';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { TransferRequestInterface } from '@/interface/request/transfer-request.interface';
import moment from 'moment';

interface Prop {
	request?: TransferRequestInterface | null;
	requestID?: string;
}

export const TRDetailsCard: React.FC<Prop> = ({ request, requestID }) => {
	const [showDetails, setShowDetails] = useState(true);

	return (
		<div className='mt-3 rounded-lg border bg-gray-100 p-3'>
			<div className='flex items-start justify-between'>
				<div className='pl-2'>
					<div className='text-base font-bold'>Transfer Request Details</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						View Transfer Request details including ID, requester, due date, and more.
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
								<dt className='text-sm/6 font-medium text-gray-500'>Transfer Request No</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{request?.request_id}
									<Badge variant={'destructive'} className={'ml-2'}>
										{request?.priority}
									</Badge>
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Transfer Request Title</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{request?.title}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Project Name</dt>
								<dd className='my-1 flex w-full flex-none cursor-pointer text-sm font-medium text-gray-900 underline'
									onClick={() => {
										if (request?.project_uuid) {
											window.open(`/project-management/${request.project_uuid}`, '_blank');
										}
									}}>
									{request?.project_name}
									<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Delivery Location</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{request?.delivery_location_name ?? '-'}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Requester</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{request?.created_by ?? '-'}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Assigned To</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{request?.assignee_name ?? '-'}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>TR Created Date</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{moment(request?.created_at).format('DD MMM, YYYY') ?? '-'}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Due Date</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium capitalize text-gray-900'>
									{moment(request?.due_date).format('DD MMM, YYYY') ?? '-'}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Linked Material Request</dt>
								{!!request?.material_request_id ? (
									<dd className='my-1 flex w-full flex-none cursor-pointer text-sm font-medium text-gray-900 underline'>
										{request?.material_request_id ?? '-'}
										<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
									</dd>
								) : (
									<dd className='my-1 flex w-full flex-none text-sm font-medium text-gray-900'>
										{'-'}
									</dd>
								)}
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>MR Created Date</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'>
									{!!request?.mr_created_date ? moment(request?.mr_created_date).format('DD MMM, YYYY • HH:MM a') : "-"}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'>Description</dt>
								<dd className='my-1 w-full flex-none text-sm font-medium capitalize text-gray-900'>
									{request?.description ?? '-'}
								</dd>
							</div>

							<div className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'>
								<dt className='text-sm/6 font-medium text-gray-500'></dt>
								<dd className='my-1 w-full flex-none text-sm font-medium text-gray-900'></dd>
							</div>
						</dl>
					</div>
				</div>
			)}
		</div>
	);
};
