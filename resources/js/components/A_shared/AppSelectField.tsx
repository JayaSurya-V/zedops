import React from 'react';

interface AppSelectFieldProps {
	id: string;
	label: string;
	options: { label: string; value: string; disabled?: boolean; hidden?: boolean }[];
	value?: string;
	required?: boolean;
	[key: string]: any;
}

export const AppSelectField: React.FC<AppSelectFieldProps> = ({ id, label, options, value, required, ...props }) => {
	return (
		<>
			<label htmlFor={id} className='block text-xs font-medium text-gray-800'>
				{label} {required && <span className='text-red-500'>*</span>}
			</label>
			<div className='mt-2'>
				<select
					id={id}
					name={id}
					value={value}
					className='focus:none block w-full appearance-none rounded-md bg-white py-2 pl-3 pr-8 text-sm capitalize text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:border-gray-300 focus:ring-0'
					{...props}
				>
					{/* Show the placeholder only if the value is empty */}
					{value === '' && (
						<option value='' disabled hidden>
							Select {label}
						</option>
					)}
					{options.map((option, index) => (
						<option key={index} value={option.value} disabled={option.disabled}>
							{option.label}
						</option>
					))}
				</select>
				{props.error && <p className='mt-1 text-xs text-red-500'>{props?.error}</p>}
			</div>
		</>
	);
};
