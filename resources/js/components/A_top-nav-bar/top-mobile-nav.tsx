'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { router, usePage } from '@inertiajs/react';

interface NavItem {
	title: string;
	url: string;
	icon?: React.ElementType;
	description?: string;
}

interface MenuGroup {
	title: string;
	items: NavItem[];
}

interface MobileNavDrawerProps {
	auth: any;
	selectedProject: any;
	TOP_MENUS: (auth: any, selectedProject: any) => MenuGroup[];
	setOpen: (open: boolean) => void;
	setDailyLogStatus: (status: boolean) => void;
	mobileOpen: boolean;
	setMobileOpen: (open: boolean) => void;
}

export default function MobileNavDrawer({
	selectedProject,
	TOP_MENUS,
	setOpen,
	setDailyLogStatus,
	mobileOpen,
	setMobileOpen,
}: MobileNavDrawerProps) {
	const { auth } = usePage().props as any;

	return (
		<div className='flex items-center justify-between lg:hidden'>
			<Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
				<SheetTrigger asChild>
					<button type='button'>
						<Menu className='h-6 w-6' />
					</button>
				</SheetTrigger>
				<SheetContent side='right' className='w-[300px] p-0'>
					<div className='p-4'>
						<div className='space-y-6'>
							{TOP_MENUS(auth, selectedProject).map(menu => (
								<div key={menu.title}>
									<p className='mb-2 text-sm font-semibold text-gray-900'>{menu.title}</p>
									<div className='space-y-1'>
										{menu.items.map(item => (
											<button
												key={item.title}
												onClick={() => {
													setMobileOpen(false);
													router.visit(item.url);
												}}
												className='flex w-full items-start gap-3 rounded-md px-4 py-3 text-left transition-colors hover:bg-gray-100'
											>
												{item.icon && (
													<item.icon className='mt-1 h-5 w-5 shrink-0 text-gray-500' />
												)}
												<div className='flex flex-col text-sm text-gray-700'>
													<span className='font-medium'>{item.title}</span>
													{item.description && (
														<span className='text-xs text-gray-500'>
															{item.description}
														</span>
													)}
												</div>
											</button>
										))}
									</div>
								</div>
							))}

							{/* Daily Logs Button */}
							<div>
								<button
									onClick={() => {
										setMobileOpen(false);
										if (!selectedProject?.id) {
											setOpen(true);
											setDailyLogStatus(true);
										} else {
											router.visit(route('daily-logs', selectedProject?.project_id));
										}
									}}
									className='block w-full rounded-md px-4 py-2 text-left text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100'
								>
									Daily Logs
								</button>
							</div>
						</div>
					</div>
				</SheetContent>
			</Sheet>
		</div>
	);
}
