import React, { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Toast } from '@/utils/toast';
import { router } from '@inertiajs/react';

export interface SurveyTemplate {
	id: number;
	title: string;
	description?: string;
	created_at: string;
	updated_at: string;
}

export default function SurveyTemplateForm({
	setOpen,
	editSurveyTemplate,
}: {
	setOpen: (open: boolean) => void;
	editSurveyTemplate?: SurveyTemplate | null;
}) {
	const [formData, setFormData] = useState<any>({
		title: editSurveyTemplate?.title || '',
		description: editSurveyTemplate?.description || '',
	});
	const [isLoading, setIsLoading] = useState(false);

	const handleSubmit = async () => {};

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
					{isLoading ? (editSurveyTemplate ? 'Updating...' : 'Saving...') : editSurveyTemplate ? 'Update' : 'Save'}
				</Button>
			</div>
		</>
	);
}
