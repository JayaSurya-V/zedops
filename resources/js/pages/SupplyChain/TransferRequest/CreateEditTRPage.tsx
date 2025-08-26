import _app from '@/pages/_app';
import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { TransferRequestInterface } from '@/interface/request/transfer-request.interface';
import { CreateEditTRForm } from '@/components/requests/transfer-request/CreateEditTRForm';

export default function CreateEditPRPage() {
	const currentUrl = window.location.href;
	const lastBeforeRoute = currentUrl.split('/').slice(-2, -1)[0];
	const requestID = currentUrl.split('/').pop();
	const isEditMode = lastBeforeRoute?.startsWith('edit');
	const isWarehouseMode = currentUrl.includes('warehouse');
	const [request, setRequest] = useState<TransferRequestInterface | null>(null);

	const getRequestById = async () => {
		try {
			const { data } = await axios.get(route('transfer-requests.show', { id: requestID }));
			setRequest(data?.data ?? null);
		} catch (error) {
			console.error("Error fetching transfer request:", error);
		}
	};

	useEffect(() => {
		if (isEditMode) getRequestById();
	}, []);

	return (
		<>
			<Head title='Create / Edit RFQ' />
			<div className='m-4 flex-1 space-y-4 rounded-lg border bg-white p-4'>
				<CreateEditTRForm
					isEditMode={isEditMode}
					isWarehouseMode={isWarehouseMode}
					request={request ?? undefined}
					requestID={requestID} />
			</div>
		</>
	);
}

CreateEditPRPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
