import React from 'react';

interface Props {
	title: string;
	description: string;
}

export default function FormSectionHeader({ title, description }: Props) {
	return (
		<div className='mb-4 flex items-start justify-between'>
			<div className='ml-2'>
				<div className='text-base font-bold'>{title}</div>
				<div className='mt-1 text-sm font-medium text-gray-500'>{description}</div>
			</div>
		</div>
	);
}
