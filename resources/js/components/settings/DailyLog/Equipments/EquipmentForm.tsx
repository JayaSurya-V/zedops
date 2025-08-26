import React, { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Toast } from '@/utils/toast';
import { router } from '@inertiajs/react';

export interface Equipment {
	id: number;
	name: string;
	description?: string;
	created_at: string;
	updated_at: string;
}
export default function EquipmentForm({
	setOpen,
	editEquipment,
}: {
	setOpen: (open: boolean) => void;
	editEquipment?: Equipment | null;
}) {
	const [formData, setFormData] = useState<any>({
		name: editEquipment?.name || '',
		description: editEquipment?.description || '',
	});
	const [isLoading, setIsLoading] = useState(false);

	const handleSubmit = async () => {
		setIsLoading(true);
		const routeUrl = editEquipment ? 'settings.update-equipment' : 'settings.store-equipment';
		const method = editEquipment ? 'put' : 'post';
		if (editEquipment?.id) {
			formData.id = editEquipment.id;
		}
		router[method](route(routeUrl), formData, {
			onSuccess: () => {
				Toast.success('Equipment ' + (editEquipment ? 'updated' : 'created') + ' successfully');
				router.visit(route('settings.equipments'));
			},
			onError: error => {
				console.log(error);
				Toast.error(Object.values(error)[0] || 'Failed to ' + (editEquipment ? 'update' : 'create') + ' equipment');
			},
			onFinish: () => {
				setIsLoading(false);
				setOpen(false);
			},
		});
	};

	return (
		<>
			<div className='mx-4 mt-4 rounded-lg bg-white shadow'>
				<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='name'>
							Name
						</Label>
						<Input
							value={formData.name}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'
							type='text'
							id='name'
							name='name'
							onChange={e => setFormData({ ...formData, name: e.target.value })}
							placeholder={'Enter Name'}
						/>
					</div>

					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='description'>
							Description
						</Label>
						<Input
							value={formData.description}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'
							type='text'
							id='description'
							name='description'
							onChange={e => setFormData({ ...formData, description: e.target.value })}
							placeholder={'Enter Description'}
						/>
					</div>
				</div>
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button variant='default' className='w-full capitalize' onClick={handleSubmit} disabled={isLoading}>
					{isLoading ? (editEquipment ? 'Updating...' : 'Saving...') : editEquipment ? 'Update' : 'Save'}
				</Button>
			</div>
		</>
	);
}
