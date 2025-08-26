'use client';

import { Checkbox } from '@/components/ui/checkbox';

export function CheckBoxComponent({
	label,
	checked,
	handleRowSelect,
}: {
	label: string | null;
	checked: boolean;
	handleRowSelect: (e: boolean) => void;
}) {
	return (
		<div className='flex items-center gap-2'>
			<Checkbox checked={checked} onCheckedChange={handleRowSelect} className='h-4 w-4' />
			{label && <span className='text-sm text-gray-700'>{label}</span>}
		</div>
	);
}
