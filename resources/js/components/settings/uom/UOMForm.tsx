import React, { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Toast } from '@/utils/toast';
import { router } from '@inertiajs/react';

export interface UOM {
	id: number;
	name: string;
	abbreviation?: string;
	created_at: string;
	updated_at: string;
}
export default function UOMForm({ setOpen, editUom }: { setOpen: (open: boolean) => void; editUom?: UOM | null }) {
	const [formData, setFormData] = useState<any>({
		name: editUom?.name || '',
		abbreviation: editUom?.abbreviation || '',
	});
	const [isLoading, setIsLoading] = useState(false);

	const handleSubmit = async () => {
		setIsLoading(true);
		const routeUrl = editUom ? 'settings.update-uom' : 'settings.store-uom';
		const method = editUom ? 'put' : 'post';
		if (editUom?.id) {
			formData.id = editUom.id;
		}
		router[method](route(routeUrl), formData, {
			onSuccess: () => {
				Toast.success('Unit of Measure ' + (editUom ? 'updated' : 'created') + ' successfully');
				router.visit(route('settings.uom'));
			},
			onError: error => {
				console.log(error);
				Toast.error(Object.values(error)[0] || 'Failed to ' + (editUom ? 'update' : 'create') + ' unit of measure');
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
						<Label className='ml-1' htmlFor='abbreviation'>
							Abbreviation
						</Label>
						<Input
							value={formData.abbreviation}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'
							type='text'
							id='abbreviation'
							name='abbreviation'
							onChange={e => setFormData({ ...formData, abbreviation: e.target.value })}
							placeholder={'Enter Abbreviation'}
						/>
					</div>
				</div>
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button variant='default' className='w-full capitalize' onClick={handleSubmit} disabled={isLoading}>
					{isLoading ? (editUom ? 'Updating...' : 'Saving...') : editUom ? 'Update' : 'Save'}
				</Button>
			</div>
		</>
	);
}
