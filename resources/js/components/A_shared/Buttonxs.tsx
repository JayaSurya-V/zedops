import React from 'react';

interface ButtonxsProps {
	className?: string;
	icon: React.ReactNode;
	label: string;
	onClick?: () => void;
}

export const Buttonxs: React.FC<ButtonxsProps> = ({ className = '', icon, label, onClick }) => (
	<div className='inline-block'>
		<div
			className={`flex cursor-pointer items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold ${className}`}
			onClick={onClick}
			tabIndex={0}
			role='button'
		>
			{icon}
			{label}
		</div>
	</div>
);
