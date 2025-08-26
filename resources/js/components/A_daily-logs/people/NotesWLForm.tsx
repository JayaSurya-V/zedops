import React, { useEffect, useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { useDailyLogStore } from '@/stores';
import { NotesCard } from '@/interface/projectmanagement.interface';
import { usePage } from '@inertiajs/react';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

export default function NotesWLForm({ notesDetails }: { notesDetails?: NotesCard }) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const { setDailyLogData, dailyLogData, setEnableSaveAll } = useDailyLogStore();

	// Add permission checks
	const hasNoAccess = auth.user.permissions.includes('projects.dailylog.none');
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	const [formData, setFormData] = useState<NotesCard>({
		employee_work_notes: notesDetails?.employee_work_notes,
		visitor_status: notesDetails?.visitor_status || false,
		visitor_notes: notesDetails?.visitor_notes,
		other_notes: notesDetails?.other_notes,
	});
	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormData(prev => ({ ...prev, [name]: value }));
		setEnableSaveAll(true);
	};

	useEffect(() => {
		setDailyLogData({ ...dailyLogData, notesDetails: formData });
	}, [formData]);

	if (hasNoAccess) {
		return null;
	}

	return (
		<div className='border-t border-gray-200'>
			<dl className='divide-y divide-gray-100'>
				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Employee Work Notes</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<AppTextAreaField
							label=''
							id='employee_work_notes'
							name='employee_work_notes'
							value={formData?.employee_work_notes}
							onChange={handleChange}
							placeholder='Write Employee Work Notes..'
							aria-label='text'
							disabled={isReadOnly}
						/>
					</dd>
				</div>

				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='flex items-center gap-2 text-sm font-medium text-gray-900'>
						<span>Visitors Notes</span>
						<Switch
							checked={formData?.visitor_status}
							value={formData?.visitor_status?.toString()}
							onCheckedChange={checked => {
								if (!isReadOnly) {
									setEnableSaveAll(true);
									setFormData(prev => ({
										...prev,
										visitor_status: checked,
									}));
								}
							}}
							id='visitor-notes'
							disabled={isReadOnly}
						/>
					</dt>

					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<AppTextAreaField
							label=''
							id='visitor_notes'
							name='visitor_notes'
							value={formData?.visitor_notes}
							onChange={handleChange}
							placeholder='Write Notes About Visitors On Site..'
							aria-label='text'
							disabled={!formData?.visitor_status || isReadOnly}


						/>
					</dd>
				</div>

				<div className='px-5 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
					<dt className='my-auto text-sm font-medium text-gray-900'>Other Notes</dt>
					<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
						<AppTextAreaField
							label=''
							id='other_notes'
							name='other_notes'
							value={formData?.other_notes}
							onChange={handleChange}
							placeholder='Write Other Notes..'
							aria-label='text'
							disabled={isReadOnly}
						/>
					</dd>
				</div>
			</dl>
		</div>
	);
}
