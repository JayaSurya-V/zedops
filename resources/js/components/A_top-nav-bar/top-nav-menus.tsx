'use client';

import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuList,
	NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { TopNavMenuItems } from '@/components/A_top-nav-bar/top-nav-menu-items';
import { TOP_MENUS } from '@/constants/top-menu.constants';
import { router, usePage } from '@inertiajs/react';
import { StarIcon } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import ProjectListDrawer from '@/components/A_top-nav-bar/project-list/project-list-drawer';
import { useState } from 'react';
import { useQuickAccessStore } from '@/stores/quickAccessStore';
import { useProjectStore } from '@/stores';

export function TopNavMenus() {
	const { auth } = usePage().props as any;
	const [open, setOpen] = useState(false);
	const { setDailyLogStatus } = useQuickAccessStore();
	const { selectedProject } = useProjectStore();

	return (
		<div className='text-black'>
			<NavigationMenu>
				<NavigationMenuList>
					{TOP_MENUS(auth, selectedProject).map(menu => (
						<NavigationMenuItem
							key={menu.title}
							className='text-gray-900 hover:bg-white hover:text-gray-900 focus:bg-transparent focus:text-gray-900'
						>
							<NavigationMenuTrigger className='focus:bg-transparent focus:text-gray-900 data-[active]:bg-white data-[state=open]:bg-white'>
								{menu.title}
							</NavigationMenuTrigger>
							<NavigationMenuContent>
								<TopNavMenuItems menu={menu} />
							</NavigationMenuContent>
						</NavigationMenuItem>
					))}
					{!auth.user.permissions.includes('projects.dailylog.none') && (
						<NavigationMenuItem
							className='cursor-pointer text-gray-900 hover:bg-white hover:text-gray-900 focus:bg-transparent focus:text-gray-900'
							onClick={() => {
								if (!selectedProject?.id) {
									setOpen(true);
									setDailyLogStatus(true);
								} else {
									router.visit(route('daily-logs', selectedProject?.project_id));
								}
							}}
						>
							<div className='group flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors focus:bg-transparent focus:text-gray-900 focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-white data-[state=open]:bg-white'>
								{/*<StarIcon className='mr-2 h-4 w-4 text-yellow-500' />*/}
								Daily Logs
							</div>
						</NavigationMenuItem>
					)}
					<NavigationMenuItem
						className='cursor-pointer text-gray-900 hover:bg-white hover:text-gray-900 focus:bg-transparent focus:text-gray-900'
						onClick={() => {
							router.visit(route('material-category-list'));
						}}
					>
						<div className='group flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors focus:bg-transparent focus:text-gray-900 focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-white data-[state=open]:bg-white'>
							Material Master
						</div>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>

			<Sheet open={open} onOpenChange={setOpen}>
				<SheetContent side='left' className='w-[400px] p-0'>
					<SheetHeader className='border-b p-4'>
						<SheetTitle>Projects</SheetTitle>
					</SheetHeader>
					<div className='flex-1 overflow-y-auto'>
						<ProjectListDrawer type='daily_log' setOpen={setOpen} />
					</div>
				</SheetContent>
			</Sheet>
		</div>
	);
}
