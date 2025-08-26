import _app from '@/pages/_app';
import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { CreateEditMRForm } from '@/components/requests/material-request/CreateEditMRForm';
import axios from 'axios';
import { MaterialRequestInterface } from '@/interface/request/material-request.interface';

export default function CreateEditMRPage() {
	const currentUrl = window.location.href;
	const lastBeforeRoute = currentUrl.split('/').slice(-2, -1)[0];
	const requestID = currentUrl.split('/').pop();
	const isEditMode = lastBeforeRoute?.startsWith('edit');
	const [request, setRequest] = useState<MaterialRequestInterface | null>(null);

	const getRequestById = async () => {
		try {
			const { data } = await axios.get(route('material-requests.show', { id: requestID }));
			setRequest(data?.data ?? null);
		} catch (error) {
			console.error('Error fetching material request:', error);
		}
	};

	useEffect(() => {
		if (isEditMode) getRequestById();
	}, []);

	return (
		<>
			<Head title='Create / Edit RFQ' />
			<div className='m-4 flex-1 space-y-4 rounded-lg border bg-white p-4'>
				<CreateEditMRForm isEditMode={isEditMode} request={request ?? undefined} />
			</div>
		</>
	);
}

CreateEditMRPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
