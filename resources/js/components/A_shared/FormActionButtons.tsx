import React from 'react';
import { Button } from '@/components/ui/button';
import { Check, Loader2, Save, Upload, XIcon } from 'lucide-react';

interface Props {
	isSubmitting: boolean;
	onSubmit: () => void;
	onCancel: () => void;
	onBulkUpload?: () => void;
	showBulkUpload?: boolean;
}

export default function FormActionButtons({ isSubmitting, onSubmit, onCancel, onBulkUpload, showBulkUpload }: Props) {
	return (
		<div className='ml-auto space-x-2'>
			<Button variant='outline' onClick={onCancel}>
				<XIcon />
				Cancel
			</Button>

			<Button variant={'outline'} onClick={onSubmit} disabled={isSubmitting} className={'bg-accent text-white'}>
				<Save />
				{isSubmitting ? (
					<>
						<Loader2 className='mr-2 h-4 w-4 animate-spin' />
						Saving...
					</>
				) : (
					'Save as Draft'
				)}
			</Button>

			{showBulkUpload && (
				<Button variant='default' onClick={onBulkUpload}>
					<Upload className='mr-2 h-4 w-4' />
					Bulk Upload Material
				</Button>
			)}

			<Button onClick={onSubmit} disabled={isSubmitting}>
				<Check />
				{isSubmitting ? (
					<>
						<Loader2 className='mr-2 h-4 w-4 animate-spin' />
						Saving...
					</>
				) : (
					'Confirm'
				)}
			</Button>
		</div>
	);
}
