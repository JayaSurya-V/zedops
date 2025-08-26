import React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface AppTextAreaFieldProps {
	id: string;
	label: string;
	value?: string;
	onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
	error?: string;
	required?: boolean;
	[key: string]: any;
}

export const AppTextAreaField: React.FC<AppTextAreaFieldProps> = ({
	id,
	label,
	value,
	onChange,
	error,
	required,
	...props
}) => {
	return (
		<div>
			<label htmlFor={id} className='block text-xs font-medium text-gray-800'>
				{label} {required && <span className='text-red-500'>*</span>}
			</label>
			<div className='mt-2'>
				<Textarea
					id={id}
					name={id}
					value={value}
					onChange={onChange}
					className={cn(
						'focus:none block w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:border-gray-300 focus:ring-0',
						error && 'outline-red-500'
					)}
					{...props}
				/>
				{error && <p className='mt-1 text-xs text-red-500'>{error}</p>}
			</div>
		</div>
	);
};
