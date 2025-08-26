import React from 'react';

type AppSolidButtonProps = {
	children?: React.ReactNode;
	onClick?: () => void;
	className?: string;
	title?: string | React.ReactNode;
	disabled?: boolean;
};

const AppButtonSolid: React.FC<AppSolidButtonProps> = ({ children, onClick, title, className, disabled = false }) => {
	return (
		<button
			onClick={onClick}
			disabled={disabled}
			className={`flex rounded border border-emerald-700 bg-emerald-700 px-4 py-2 text-center text-sm font-semibold capitalize text-white shadow-sm hover:bg-emerald-800 ${className}`}
		>
			{children} {title}
		</button>
	);
};

export default AppButtonSolid;
