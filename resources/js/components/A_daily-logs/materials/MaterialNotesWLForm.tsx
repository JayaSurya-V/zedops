import React, { useState } from 'react';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

interface MaterialNotesWLFormProps {
	materialNotes: string;
	handleChange: (materialNotes: string) => void;
	isReadOnly: boolean;
}

export default function MaterialNotesWLForm({
	materialNotes,
	handleChange,
	isReadOnly
}: MaterialNotesWLFormProps) {
	return (
		<div className='border-t border-gray-200'>
			<dl className='divide-y divide-gray-100'>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Material Notes</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
							<AppTextAreaField
								label=''
								id='notes'
								name='notes'
								aria-label='Material Notes'
								value={materialNotes}
								placeholder='Write Material Notes..'
								onChange={e => handleChange(e.target.value)}
								disabled={isReadOnly}
							/>
					</dd>
				</div>
			</dl>
		</div>
	);
}
