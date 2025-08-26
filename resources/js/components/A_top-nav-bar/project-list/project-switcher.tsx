import { useState } from 'react';
import { ChevronRightIcon } from '@heroicons/react/24/solid';
import ProjectListDrawer from '@/components/A_top-nav-bar/project-list/project-list-drawer';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { router, usePage } from '@inertiajs/react';
import { useProjectStore } from '@/stores';
import MobileNavDrawer from '@/components/A_top-nav-bar/top-mobile-nav';
import { TOP_MENUS } from '@/constants/top-menu.constants';

interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

export default function ProjectSwitcher() {
	const [open, setOpen] = useState<boolean>(false);
	const { selectedProject } = useProjectStore();
	const { auth } = usePage().props as unknown as { auth: Auth };

	const [dailyLogStatus, setDailyLogStatus] = useState(false);
	const [mobileOpen, setMobileOpen] = useState(false);

	return (
		<div className='flex w-full items-center gap-3'>
			<MobileNavDrawer
				auth={auth}
				selectedProject={selectedProject}
				TOP_MENUS={TOP_MENUS}
				setOpen={setOpen}
				mobileOpen={mobileOpen}
				setMobileOpen={setMobileOpen}
				setDailyLogStatus={setDailyLogStatus}
			/>
			<Link
				href='/'
				className='flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground'
			>
				<img src='/images/logo.png' alt='ZedOps' className='rounded-md' />
			</Link>

			{!auth.user.permissions.includes('projects.none') && (
				<>
					<Button
						variant='secondary'
						onClick={() => setOpen(true)}
						className='flex h-9 items-center gap-2 whitespace-nowrap px-2 py-2 text-xs sm:text-sm'
					>
						<span className='max-w-[100px] truncate font-semibold'>
							{selectedProject?.project_name || 'Select Project'}
						</span>
						<ChevronRightIcon className='size-4' />
					</Button>

					<Sheet open={open} onOpenChange={setOpen}>
						<SheetContent side='left' className='w-[400px] p-0'>
							<SheetHeader className='border-b p-4'>
								<SheetTitle>Projects</SheetTitle>
							</SheetHeader>
							<div className='max-h-[calc(113vh-200px)] flex-1 overflow-y-auto'>
								<ProjectListDrawer setOpen={setOpen} />
							</div>
						</SheetContent>
					</Sheet>
				</>
			)}
		</div>
	);
}
