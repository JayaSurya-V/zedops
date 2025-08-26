import { Link, useForm } from '@inertiajs/react';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
	LogOut,
	Settings,
	Bell,
	HelpCircle,
	Grid,
	Book,
	MessageCircle,
	LifeBuoy,
	Puzzle,
	PuzzleIcon,
	Gift,
	Boxes,
	Bot,
	X,
	Loader2,
	CircleX,
} from 'lucide-react';
import ProjectSwitcher from '@/components/A_top-nav-bar/project-list/project-switcher';
import { TopNavMenus } from '@/components/A_top-nav-bar/top-nav-menus';
import MobileNavDrawer from '@/components/A_top-nav-bar/top-mobile-nav';
import { router, usePage } from '@inertiajs/react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useEffect, useState } from 'react';
import { Notification } from '@/types/Notification';
import { Toast } from '@/utils/toast';
import { TOP_MENUS } from '@/constants/top-menu.constants';
import { getInitials } from '@/utils/helper';
import axios from 'axios';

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

const WINDOW: any = window;
export default function TopNavBarMain() {
	const { post, processing } = useForm<Record<string, unknown>>({});
	const [isAIOpen, setIsAIOpen] = useState(false);
	const [isNavigating, setIsNavigating] = useState(false);
	const { auth } = usePage().props as unknown as { auth: Auth };
	const user = auth.user;
	const storedNotifications = localStorage.getItem(`notifications.${user.id}`);
	const initialNotifications = storedNotifications ? JSON.parse(storedNotifications) : [];
	const [notificationsData, setNotificationsData] = useState<Notification[]>(initialNotifications);
	const [open, setOpen] = useState(false);
	const [dailyLogStatus, setDailyLogStatus] = useState(false);
	const selectedProject = usePage().props.selectedProject;
	// Get initials from name

	const handleNavigation = (path: string) => {
		setIsNavigating(true);
		router.get(
			path,
			{},
			{
				onFinish: () => setIsNavigating(false),
			}
		);
	};
	const removeAllFromLocalStorage = () => {
		localStorage.removeItem(`notifications.${user.id}`);
		setNotificationsData([]);
	};

	const handleRemoveNotification = (notificationId: number) => {
		setNotificationsData((prevNotifications: Notification[]) =>
			prevNotifications.filter(notification => notification.id !== notificationId)
		);
		localStorage.setItem(
			`notifications.${user.id}`,
			JSON.stringify(notificationsData.filter(notification => notification.id !== notificationId))
		);
	};

	useEffect(() => {
		const echo = WINDOW.Echo.private(`users.${user.id}`).listen('NotificationsEvent', (e: any) => {
			localStorage.setItem(`notifications.${user.id}`, JSON.stringify([...initialNotifications, e.notification]));
			setNotificationsData((prevNotifications: Notification[]) => [e.notification, ...prevNotifications]);
			Toast.info(
				e.notification.title,
				e.notification.description,
				e.notification.url ? <Link href={e.notification.url}>View</Link> : null
			);
		});
		return () => {
			echo.stopListening('NotificationsEvent');
			WINDOW.Echo.leave(`users.${user.id}`);
		};
	}, []);

	const handleLogout = async () => {
		try {
			const response = await axios.post(route('tenant-logout'));
			if (response.data.redirect) {
				window.location.href = response.data.redirect;
			}
		} catch (error) {
			console.error('Error logging out:', error);
		}
	};

	return (
		<div className='sticky top-0 z-40 w-full border-b bg-background backdrop-blur'>
			<div className='flex h-16 items-center justify-between px-6'>
				<div className='flex items-center gap-4'>
					<ProjectSwitcher />
					<div className='hidden items-center gap-3 lg:flex'>
						<TopNavMenus />
					</div>
				</div>

				<div className='flex items-center gap-0 sm:gap-4'>
					{/*<CommandSearch />*/}

					<div className='h-6 w-px bg-border/50' />
					<Popover>
						<PopoverTrigger asChild>
							<Button variant='ghost' size='icon' className='relative hover:bg-accent/50'>
								<Boxes className='h-5 w-5 text-muted-foreground' />
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-72 p-6 text-center' align='end'>
							<div className='flex flex-col items-center justify-center space-y-4'>
								<Boxes className='h-10 w-10 text-muted-foreground' />
								<h4 className='text-lg font-semibold text-muted-foreground'>Coming Soon</h4>
								<p className='text-sm text-muted-foreground'>
									App Marketplace section is currently under development.
								</p>
							</div>
							{/* <div className='grid grid-cols-2 gap-4 p-4'>
									<Button
										variant='ghost'
										className='flex h-24 flex-col items-center justify-center hover:bg-accent/50'
									>
										<PuzzleIcon className='mb-2 h-8 w-8 text-primary' />
										<span className='text-xs'>Integrations</span>
									</Button>
									<Button
										variant='ghost'
										className='flex h-24 flex-col items-center justify-center hover:bg-accent/50'
									>
										<Gift className='mb-2 h-8 w-8 text-primary' />
										<span className='text-xs'>Extensions</span>
									</Button>
								</div>
								<div className='border-t p-2'>
									<Button
										variant='ghost'
										className='w-full justify-center text-sm text-primary'
										onClick={() => handleNavigation('/marketplace')}
										disabled={isNavigating}
									>
										{isNavigating ? (
											<>
												<Loader2 className='mr-2 h-4 w-4 animate-spin' />
												Loading...
											</>
										) : (
											'View Marketplace'
										)}
									</Button>
								</div> */}
						</PopoverContent>
					</Popover>

					<Popover>
						<PopoverTrigger asChild>
							<Button variant='ghost' size='icon' className='relative hover:bg-accent/50'>
								<HelpCircle className='h-5 w-5 text-muted-foreground' />
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-72 p-6 text-center' align='end'>
							<div className='flex flex-col items-center justify-center space-y-4'>
								<HelpCircle className='h-10 w-10 text-muted-foreground' />
								<h4 className='text-lg font-semibold text-muted-foreground'>Coming Soon</h4>
								<p className='text-sm text-muted-foreground'>
									Help & Resources section is currently under development.
								</p>
							</div>

							{/*
                                <div className='flex flex-col'>
                                 <div className='flex items-center justify-between border-b px-4 py-2'>
         	                           <h4 className='font-semibold'>Help & Resources</h4>
                                </div>
                                <div className='p-2'>
                                    <Button
                                        variant='ghost'
                                        className='w-full justify-start gap-2 px-2 py-1.5 text-sm'
                                        onClick={() => handleNavigation('/documentation')}
                                        disabled={isNavigating}
                                    >
                                        <Book className='h-4 w-4' />
                                        <span>Documentation</span>
                                    </Button>
                                    <Button
                                 	       variant='ghost'
                                        className='w-full justify-start gap-2 px-2 py-1.5 text-sm'
                                        onClick={() => handleNavigation('/support')}
                                        disabled={isNavigating}
                                    >
                                        <MessageCircle className='h-4 w-4' />
                                        <span>Support</span>
                         	           </Button>
                                    <Button
                                        variant='ghost'
                                        className='w-full justify-start gap-2 px-2 py-1.5 text-sm'
                                        onClick={() => handleNavigation('/help-center')}
                                        disabled={isNavigating}
                                    >
       	                                 <LifeBuoy className='h-4 w-4' />
                                        <span>Help Center</span>
                                    </Button>
                                </div>
                            </div>
                            */}
						</PopoverContent>
					</Popover>

					<div className='h-6 w-px bg-border/50' />

					<Popover>
						<PopoverTrigger>
							<Button
								// onClick={() => getNotificationTray()}
								variant='ghost'
								size='icon'
								className='relative hover:bg-accent/50'
							>
								<Bell className='h-5 w-5 text-muted-foreground' />
								{notificationsData?.length > 0 && (
									<span className='absolute right-2.5 top-2.5 flex h-2 w-2'>
										<span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75'></span>
										<span className='relative inline-flex h-2 w-2 rounded-full bg-red-500'></span>
									</span>
								)}
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-[400px] p-0' align='end'>
							<div className='flex flex-col'>
								<div className='flex items-center justify-between border-b px-4 py-2'>
									<h4 className='font-semibold'>Notifications</h4>
									<Button
										onClick={() => removeAllFromLocalStorage()}
										variant='ghost'
										size='sm'
										className='text-xs text-muted-foreground'
									>
										Clear all
									</Button>
								</div>
								<div className='flex max-h-[300px] flex-col divide-y overflow-y-auto'>
									{/* Sample notifications */}
									{notificationsData?.length > 0 ? (
										notificationsData
											?.slice(0, 3)
											.map((notification: Notification, index: number) => (
												<div
													key={index}
													onClick={() => notification?.url && router.visit(notification?.url)}
													className='flex cursor-pointer items-start gap-4 p-4 hover:bg-accent/50'
												>
													<div className='flex h-8 w-8 items-center justify-center rounded-full bg-primary/10'>
														<Bell className='h-4 w-4 text-primary' />
													</div>
													<div className='flex-1'>
														<p className='line-clamp-1 text-xs'>{notification?.title}</p>
														<p className='text-xs text-muted-foreground'>
															{notification?.description}
														</p>
													</div>
													<div className='flex items-center justify-center'>
														<button
															onClick={e => {
																e.stopPropagation();
																handleRemoveNotification(notification?.id);
															}}
															className='h-4 w-4 items-center'
														>
															<CircleX className='h-4 w-4 text-muted-foreground' />
														</button>
													</div>
												</div>
											))
									) : (
										<div className='flex items-center justify-center px-4 py-2'>
											<p className='bg-primary/10 px-2 text-xs text-muted-foreground'>
												No notifications
											</p>
										</div>
									)}
								</div>
								<div className='border-t p-2'>
									<Button
										variant='ghost'
										className='w-full justify-center text-sm text-primary'
										onClick={() => handleNavigation('/notifications')}
										disabled={isNavigating}
									>
										{isNavigating ? (
											<>
												<Loader2 className='mr-2 h-4 w-4 animate-spin' />
												Loading...
											</>
										) : (
											'View all notifications'
										)}
									</Button>
								</div>
							</div>
						</PopoverContent>
					</Popover>

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant='ghost' className='relative h-8 w-8 rounded-full hover:bg-accent/50'>
								<Avatar className='h-8 w-8'>
									{/* <AvatarImage src='/avatars/01.png' alt={auth.user.name} /> */}
									<AvatarFallback>{getInitials(auth.user.name)}</AvatarFallback>
								</Avatar>
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent className='w-56' align='end' forceMount>
							<DropdownMenuLabel className='font-normal'>
								<div className='flex flex-col space-y-1'>
									<p className='text-sm font-medium leading-none'>{auth.user.email}</p>
									<p className='text-xs leading-none text-muted-foreground'>{auth.user.name}</p>
								</div>
							</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								className='hover:bg-accent/50'
								onClick={() => handleNavigation('/settings')}
								disabled={isNavigating}
							>
								<Settings className='mr-2 h-4 w-4' />
								<span>Settings</span>
							</DropdownMenuItem>
							<DropdownMenuItem
								className='hover:bg-accent/50'
								onClick={() => handleLogout()}
								disabled={processing}
							>
								{processing ? (
									<>
										<Loader2 className='mr-2 h-4 w-4 animate-spin' />
										<span>Logging out...</span>
									</>
								) : (
									<>
										<LogOut className='mr-2 h-4 w-4' />
										<span>Log out</span>
									</>
								)}
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
		</div>
	);
}
