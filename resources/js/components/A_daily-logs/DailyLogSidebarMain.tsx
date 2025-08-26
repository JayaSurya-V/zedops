import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';

export default function DailyLogSidebarMain({
																							dailyLogMenu,
																							isOpen = true,
																						}: {
	dailyLogMenu: {
		name: string;
		icon: React.ReactNode;
		component: React.ReactNode;
	}[];
	isOpen?: boolean;
}) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const hasNoAccess = auth.user.permissions.includes('projects.dailylog.none');
	const [selectedMenu, setSelectedMenu] = useState(dailyLogMenu[0]);

	if (hasNoAccess) {
		return null;
	}

	return (
		<div className='flex min-h-0 flex-1 capitalize'>
			<div
				className={`${isOpen ? 'w-64' : 'w-16'} flex flex-col border-l border-r border-gray-200 bg-white shadow-sm transition-all duration-300`}
			>
				<ul role='list' className='flex-1'>
					{dailyLogMenu.map((menu, index) => (
						<li
							key={index}
							className={`relative flex cursor-pointer items-center gap-x-4 px-6 py-4 hover:bg-gray-100 ${
								selectedMenu.name === menu.name ? 'bg-gray-200' : ''
							}`}
							onClick={() => setSelectedMenu(menu)}
						>
							{menu.icon}
							{isOpen && <p className='ml-1 text-sm font-medium text-gray-900'>{menu.name}</p>}
						</li>
					))}
				</ul>
			</div>

			<div className='min-h-0 flex-1 overflow-y-auto bg-gray-50 px-0 py-3'>{selectedMenu.component}</div>
		</div>
	);
}
