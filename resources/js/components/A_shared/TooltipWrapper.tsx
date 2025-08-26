import React from 'react';

interface TooltipWrapperProps {
	children: React.ReactNode;
	text: string;
	onClick?: () => void;
}

const TooltipWrapper: React.FC<TooltipWrapperProps> = ({ children, text, onClick }) => {
	return (
		<div className='group relative cursor-pointer' onClick={onClick}>
			{children}
			<span className='absolute left-3/4 top-full mt-1 hidden w-max -translate-x-1/2 rounded-md bg-gray-800 px-2 py-1 text-xs text-white shadow-md group-hover:block'>
				{text}
			</span>
		</div>
	);
};

export default TooltipWrapper;
