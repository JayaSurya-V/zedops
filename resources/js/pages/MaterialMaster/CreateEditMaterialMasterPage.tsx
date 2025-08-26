import _app from '@/pages/_app';
import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import CreateEditMaterialMasterForm from '@/components/material-master/materials/CreateEditMaterialMasterForm';
import axios from 'axios';
import { MaterialMasterItemInterface } from '@/interface/material-item.interface';

export default function CreateEditMaterialMasterPage() {
	const currentUrl = window.location.href;
	const lastBeforeRoute = currentUrl.split('/').slice(-2, -1)[0];
	const materialID = currentUrl.split('/').pop();
	const isEditMode = lastBeforeRoute?.startsWith('edit');
	const [material, setMaterial] = useState<MaterialMasterItemInterface | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const getMaterialById = async () => {
		try {
			setLoading(true);
			setError(null);

			const { data } = await axios.get(route('material-master.view', { id: materialID }));

			if (!data.status) {
				throw new Error(data.message || 'Failed to fetch material');
			}

			setMaterial(data.data);
			return data.data;
		} catch (err: unknown) {
			const msg =
				(axios.isAxiosError(err) && err.response?.data?.message) ||
				(err as Error)?.message ||
				'Something went wrong';
			setError(msg);
			console.error('Error:', err);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (isEditMode) getMaterialById();
	}, []);

	return (
		<>
			<Head title='Material Master' />
			<div className='m-4 flex-1 space-y-4 rounded-lg border bg-white px-4 pb-4 pt-3'>
				<CreateEditMaterialMasterForm isEditMode={isEditMode} material={material ?? undefined} />
			</div>
		</>
	);
}

CreateEditMaterialMasterPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
