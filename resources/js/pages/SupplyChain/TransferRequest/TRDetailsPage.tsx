import _app from '@/pages/_app';
import React, { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import BackButton from '@/components/A_shared/BackButton';
import { TRDetailsCard } from '@/components/requests/transfer-request/TRDetailsCard';
import { TRDetailsItemListTable } from '@/components/requests/transfer-request/TRDetailsItemListTable';
import { PencilSquareIcon } from '@heroicons/react/16/solid';
import { Button } from '@/components/ui';
import { TransferRequestInterface } from '@/interface/request/transfer-request.interface';
import axios from 'axios';
import { Workflow } from 'lucide-react';
import { MRDetailsCard } from '@/components/requests/material-request/MRDetailsCard';
import { MRDetailsItemListTable } from '@/components/requests/material-request/MRDetailsItemListTable';
import { CurrentWorkflowTimeline } from '@/components/supply-chain/workflow/timeline/CurrentWorkflowTimeline';
import { RejectedWorkflowTimeline } from '@/components/supply-chain/workflow/timeline/RejectedWorkflowTimeline';
import { ApprovedWorkflowTimeline } from '@/components/supply-chain/workflow/timeline/ApprovedWorkflowTimeline';

export default function TRDetailsPage() {
	const currentUrl = window.location.href;
	const requestID = currentUrl.split('/').pop();
	const [request, setRequest] = useState<TransferRequestInterface | null>(null);

	const [openWorkflow, setOpenWorkflow] = React.useState(true);

	const getRequestById = async () => {
		try {
			const { data } = await axios.get(route('transfer-requests.show', { id: requestID }));
			setRequest(data?.data ?? null);
		} catch (error) {
			console.error("Error fetching transfer request:", error);
		}
	};

	useEffect(() => {
		getRequestById();
	}, []);

	return (
		<>
			<Head title='Transfer Request Details' />
			<div className='my-3 grid grid-cols-12 gap-3' style={{ height: 'calc(100vh - 94px)' }}>
				<div
					className={`h-full overflow-y-auto rounded-lg border bg-white p-4 transition-all duration-300 ${
						openWorkflow ? 'col-span-7 ml-3' : 'col-span-12 mx-3'
					}`}
				>
					<div className='mb-6 flex items-center'>
						<BackButton label='' to='/transfer-request' />
						<div className='ml-4'>
							<h2 className='text-xl font-bold'>Transfer Request : {request?.request_id ?? '-'}</h2>
							<p className='text-gray-500'>
								View and manage the details of this transfer request.
							</p>
						</div>
						<div className='ml-auto space-x-2'>
							<Button
								onClick={() => {
									router.visit('/transfer-request/edit/' + requestID);
								}}>
								<PencilSquareIcon />
								Edit
							</Button>
							<Button
								onClick={() => {
									router.visit('/transfer-request/edit/' + requestID + '?warehouse=true');
								}}
							>
								<PencilSquareIcon />
								Approve Quantities
							</Button>
							<Button className={'bg-accent'} onClick={() => setOpenWorkflow(!openWorkflow)}>
								<Workflow />
								{openWorkflow ? 'Hide' : 'Show'}&nbsp;Workflow
							</Button>
						</div>
					</div>

					<div className='space-y-3'>
						<TRDetailsCard request={request} requestID={requestID} />
						<TRDetailsItemListTable request={request} requestID={requestID} />
					</div>
				</div>

				{openWorkflow && (
					<div className='col-span-5 mr-3 h-full overflow-y-auto rounded-lg border bg-white transition-all duration-300'>
						<div className='flex items-center justify-between border-b p-4'>
							<h2 className='text-lg font-bold'>Workflow Timeline</h2>
						</div>
						<div className='space-y-3'>
							<CurrentWorkflowTimeline />
							<RejectedWorkflowTimeline />
							<ApprovedWorkflowTimeline />
						</div>
					</div>
				)}
			</div>
		</>
	);
}

TRDetailsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
