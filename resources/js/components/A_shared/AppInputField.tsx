import React from 'react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { MessageCircleQuestion } from 'lucide-react';
import { Input } from '@headlessui/react';

interface AppInputFieldProps {
	id: string;
	label?: string;
	type?: string;
	value?: string;
	onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	error?: string;
	required?: boolean;
	tooltip?: string;
	[key: string]: any;
}

export const AppInputField: React.FC<AppInputFieldProps> = ({
	id,
	label,
	type = 'text',
	value,
	onChange,
	error,
	required,
	tooltip = null,
	...props
}) => {
	return (
		<>
			{label && (
				<label htmlFor={id} className='inline-flex gap-1 text-xs font-medium text-gray-800'>
					{label} {required && <span className='text-red-500'>*</span>}
					{tooltip && (
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger asChild>
									<span>
										<MessageCircleQuestion className='h-4 w-4 cursor-pointer' />
									</span>
								</TooltipTrigger>
								<TooltipContent className='max-w-xs'>{tooltip}</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					)}
				</label>
			)}
			<div className='mt-2'>
				<Input
					id={id}
					name={id}
					type={type}
					value={value}
					onChange={onChange}
					className={cn(
						'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-0 focus:ring-offset-0 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
						error && 'outline-red-500'
					)}
					{...props}
				/>
				{error && <p className='mt-1 text-xs text-red-500'>{error}</p>}
			</div>
		</>
	);
};
