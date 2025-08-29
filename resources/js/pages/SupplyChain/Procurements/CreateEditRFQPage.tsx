import _app from '@/pages/_app';
import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import CreateEditRFQForm from '@/components/supply-chain/procurements/rfqs/CreateEditRFQForm';
import BackButton from '@/components/A_shared/BackButton';
import { Button } from '@/components/ui';
import { SaveIcon, SendIcon } from 'lucide-react';
import { PurchaseRequestInterface } from '@/interface/request/purchase-request.interface';
import axios from 'axios';
import { RFQInterface } from '@/interface/procurement/rfq.interface';

export default function CreateEditRFQPage() {
	const currentUrl = window.location.href;
	const lastSegment = currentUrl.split('/').pop();
	const queryParams = new URLSearchParams(window.location.search);
	const prID = queryParams.get('purchase_request_id') || null;
	const rfqID = queryParams.get('rfq_id') || null;
	const isEditMode = lastSegment?.startsWith('edit-') || lastSegment?.startsWith('rfq-');

	const [request, setRequest] = useState<PurchaseRequestInterface | null>(null);
	const [rfqData, setRfqData] = useState<RFQInterface | null>(null);

	const getRequestById = async (purchase_request_id?: string) => {
		try {
			const { data } = await axios.get(route('purchase-requests.show', { id: prID || purchase_request_id }));
			setRequest(data?.data ?? null);
		} catch (error) {
			console.error('Error fetching purchase request:', error);
		}
	};

	const getRFQById = async () => {
		try {
			const { data } = await axios.get(route('rfqs.show', { id: rfqID }));
			setRfqData(data ?? null);
		} catch (error) {
			console.error('Error fetching rfq detail:', error);
		}
	};

	useEffect(() => {
		getRequestById('3');
		getRFQById();
	}, []);

	return (
		<>
			<Head title='Create / Edit RFQ' />
			<div className='mx-auto max-w-5xl flex-1 space-y-4 p-8 px-16 pt-6 sm:px-16 lg:px-8'>
				<div className='mb-6 flex items-center'>
					<BackButton label='' to='/supply-chain/procurements' />
					<div className='ml-4'>
						<h2 className='text-3xl font-bold'>{isEditMode ? 'Edit ' : 'Create'} RFQ</h2>
						<p className='text-muted-foreground'>
							Create RFQ for purchase requests and manage vendor quotes.
						</p>
					</div>
					<div className='ml-auto space-x-2'>
						<Button variant='outline' className='bg-white text-gray-700'>
							<SaveIcon className='h-4 w-4' />
							Save as Draft
						</Button>

						<Button variant='default'>
							<SendIcon className='h-4 w-4' />
							Send RFQ
						</Button>
					</div>
				</div>

				<div className=''>
					<CreateEditRFQForm request={request ?? undefined} rfqData={rfqData} />
				</div>
			</div>
		</>
	);
}

CreateEditRFQPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
