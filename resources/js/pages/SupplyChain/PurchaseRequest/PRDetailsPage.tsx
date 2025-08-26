import _app from '@/pages/_app';
import React, { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import BackButton from '@/components/A_shared/BackButton';
import { PRDetailsItemListTable } from '@/components/requests/purchase-request/PRDetailsItemListTable';
import { PencilSquareIcon } from '@heroicons/react/16/solid';
import { Button } from '@/components/ui';
import { PRDetailsCard } from '@/components/requests/purchase-request/PRDetailsCard';
import { PurchaseRequestInterface } from '@/interface/request/purchase-request.interface';
import axios from 'axios';
import { CurrentWorkflowTimeline } from '@/components/supply-chain/workflow/timeline/CurrentWorkflowTimeline';
import { RejectedWorkflowTimeline } from '@/components/supply-chain/workflow/timeline/RejectedWorkflowTimeline';
import { ApprovedWorkflowTimeline } from '@/components/supply-chain/workflow/timeline/ApprovedWorkflowTimeline';
import { Workflow } from 'lucide-react';

export default function PRDetailsPage() {
	const currentUrl = window.location.href;
	const requestID = currentUrl.split('/').pop();
	const [request, setRequest] = useState<PurchaseRequestInterface | null>(null);

	const [openWorkflow, setOpenWorkflow] = React.useState(true);

	const getRequestById = async () => {
		try {
			const { data } = await axios.get(route('purchase-requests.show', { id: requestID }));
			setRequest(data?.data ?? null);
		} catch (error) {
			console.error('Error fetching purchase request:', error);
		}
	};

	useEffect(() => {
		getRequestById();
	}, []);

	return (
		<>
			<Head title='Purchase Request Details' />
			<div className='my-3 grid grid-cols-12 gap-3' style={{ height: 'calc(100vh - 94px)' }}>
				<div
					className={`h-full overflow-y-auto rounded-lg border bg-white p-4 transition-all duration-300 ${
						openWorkflow ? 'col-span-7 ml-3' : 'col-span-12 mx-3'
					}`}
				>
					<div className='mb-6 flex items-center'>
						<BackButton label='' to='/purchase-request' />
						<div className='ml-4'>
							<h2 className='text-xl font-bold'>Purchase Request : {request?.request_id ?? '-'}</h2>
							<p className='text-gray-500'>
								View and manage the details of this purchase request and request status.
							</p>
						</div>
						<div className='ml-auto space-x-2'>
							<Button
								onClick={() => {
									router.visit('/purchase-request/edit/' + requestID);
								}}
							>
								<PencilSquareIcon />
								Edit
							</Button>
							<Button className={'bg-accent'} onClick={() => setOpenWorkflow(!openWorkflow)}>
								<Workflow />
								{openWorkflow ? 'Hide' : 'Show'}&nbsp;Workflow
							</Button>
						</div>
					</div>

					<div className='space-y-4'>
						<PRDetailsCard request={request ?? undefined} requestID={requestID} />
						<PRDetailsItemListTable request={request ?? undefined} requestID={requestID} />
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

PRDetailsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
