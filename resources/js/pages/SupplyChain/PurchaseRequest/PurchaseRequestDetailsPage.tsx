import _app from '@/pages/_app';
import React, { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import BackButton from '@/components/A_shared/BackButton';
import { PRDetailsItemListTable } from '@/components/requests/purchase-request/PRDetailsItemListTable';
import { Button } from '@/components/ui';
import { PRDetailsCard } from '@/components/requests/purchase-request/PRDetailsCard';
import { PurchaseRequestInterface } from '@/interface/request/purchase-request.interface';
import axios from 'axios';
import { Plus } from 'lucide-react';

export default function PurchaseRequestDetailsPage() {
	const currentUrl = window.location.href;
	const requestID = currentUrl.split('/').pop();
	const [request, setRequest] = useState<PurchaseRequestInterface | null>(null);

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
			<div className='m-4 flex-1 space-y-4 rounded-lg border bg-white p-4'>
				<div className='mb-6 flex items-center'>
					<BackButton label='' to='/supply-chain/procurements' />
					<div className='ml-4'>
						<h2 className='text-xl font-bold'>Purchase Request : PR-101010-2025</h2>
						<p className='text-gray-500'>
							View and manage the details of this purchase request and request status.
						</p>
					</div>
					<div className='ml-auto space-x-2'>
						<Button
							onClick={() => {
								router.visit(`/supply-chain/procurements/create-rfq?purchase_request_id=${requestID}`);
							}}
						>
							<Plus />
							Create RFQ
						</Button>
					</div>
				</div>

				<div className='space-y-4'>
					<PRDetailsCard request={request ?? undefined} requestID={requestID} />
					<PRDetailsItemListTable request={request ?? undefined} requestID={requestID} />
				</div>
			</div>
		</>
	);
}

PurchaseRequestDetailsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
