import React from 'react';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

export interface Tab {
	label: string;
	route: string;
	active: boolean;
}

interface CustomTabsProps {
	tabs: Tab[];
	className?: string;
}

export const AppTabs: React.FC<CustomTabsProps> = ({ tabs, className }) => {
	return (
		<div className={cn('items-center gap-2 rounded-md bg-muted p-3 inline-block', className)}>
			{tabs.map(tab => (
				<Link
					key={tab.route}
					href={tab.route}
					className={cn(
						'rounded-md px-6 py-2 text-sm transition-colors font-bold cursor-pointer',
						tab.active ? 'bg-white text-primary shadow' : 'text-muted-foreground'
					)}
				>
					{tab.label}
				</Link>
			))}
		</div>
	);
};
