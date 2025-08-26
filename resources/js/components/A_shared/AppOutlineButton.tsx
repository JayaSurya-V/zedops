import React from 'react';
import { Link } from '@inertiajs/react';

type AppOutlineButtonProps = {
	children?: React.ReactNode;
	onClick?: () => void;
	className?: string;
	title?: string;
	disabled?: boolean;
};

const AppButtonOutline: React.FC<AppOutlineButtonProps> = ({
	children,
	onClick,
	title,
	className,
	disabled = false,
}) => {
	return (
		<button
			onClick={onClick}
			className={`flex rounded border border-emerald-800 bg-white px-4 py-2 text-center text-sm font-semibold text-emerald-800 shadow-sm hover:bg-emerald-50 ${className}`}
			disabled={disabled}
		>
			{children} {title}
		</button>
	);
};

export default AppButtonOutline;
