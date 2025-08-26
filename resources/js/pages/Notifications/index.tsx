import React, { useEffect } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import _app from '@/pages/_app';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Bell, Calendar, FileText, Users, Building2, Search, Filter, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Toast } from '@/utils/toast';
import axios from 'axios';

const WINDOW: any = window;
export default function NotificationsPage() {
	const user = usePage().props.auth.user;
	const [notificationsData, setNotificationsData] = React.useState<any>([]);
	const [enableLoading, setEnableLoading] = React.useState<number | null>(null);
	useEffect(() => {
		const echo = WINDOW.Echo.private(`users.${user.id}`).listen('NotificationsEvent', (e: any) => {
			setNotificationsData((prevNotifications: any) => [e.notification, ...prevNotifications]);
		});
		return () => {
			echo.stopListening('NotificationsEvent');
			WINDOW.Echo.leave(`users.${user.id}`);
		};
	}, []);

	useEffect(() => {
		const getAllNotifications = async () => {
			try {
				const response = await axios.get(`${route('notifications.all')}?limit=0-10`);
				setNotificationsData(response.data.notifications);
			} catch (error) {
				console.error('Error fetching notifications:', error);
			}
		};
		getAllNotifications();
	}, [enableLoading]);
	const handleMarkAsReadAndUnread = (notificationId: number) => {
		router.post(
			route('notifications.mark-as-read-unread', { id: notificationId }),
			{},
			{
				onBefore: () => {
					setEnableLoading(notificationId);
				},
				onError: () => {
					Toast.error('Failed to mark notification as read/unread');
				},
				onFinish: () => {
					setEnableLoading(null);
				},
			}
		);
	};
	return (
		<>
			<Head title='Notifications' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='flex items-center justify-between'>
					<div>
						<h2 className='text-3xl font-bold'>Notifications</h2>
						<p className='text-muted-foreground'>Manage and view all your notifications</p>
					</div>
					<Button variant='outline' className='gap-2'>
						<Bell className='h-4 w-4' />
						Mark all as read
					</Button>
				</div>

				{/* Filters */}
				<div className='flex items-center gap-4 border-b pb-4'>
					<div className='relative flex-1'>
						<Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground' />
						<Input placeholder='Search notifications...' className='w-full max-w-sm pl-10' />
					</div>
					<Select defaultValue='all'>
						<SelectTrigger className='w-[180px]'>
							<SelectValue placeholder='Filter by type' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='all'>All Notifications</SelectItem>
							<SelectItem value='projects'>Projects</SelectItem>
							<SelectItem value='tasks'>Tasks</SelectItem>
							<SelectItem value='team'>Team</SelectItem>
							<SelectItem value='documents'>Documents</SelectItem>
						</SelectContent>
					</Select>
					<Select defaultValue='all'>
						<SelectTrigger className='w-[180px]'>
							<SelectValue placeholder='Filter by date' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='all'>All Time</SelectItem>
							<SelectItem value='today'>Today</SelectItem>
							<SelectItem value='week'>This Week</SelectItem>
							<SelectItem value='month'>This Month</SelectItem>
						</SelectContent>
					</Select>
				</div>

				{/* Notifications List */}
				<div className='space-y-1'>
					{/* Project Notification */}
					{notificationsData.length > 0 ? (
						notificationsData?.map((notification: any, index: number) => (
							<div
								key={notification.id}
								className={`flex items-start gap-4 rounded-lg border p-4 hover:bg-accent/50 ${notification.is_read ? 'opacity-60' : ''}`}
							>
								<div className='flex h-10 w-10 items-center justify-center rounded-full bg-primary/10'>
									<FileText className='h-5 w-5 text-primary' />
								</div>
								<div className='flex-1'>
									<div className='flex items-start justify-between gap-4'>
										<div>
											<p className='font-medium'>{notification.title}</p>
											<p className='text-sm text-muted-foreground'>{notification.description}</p>
										</div>
										{notification.is_read ? (
											<Button
												onClick={() => handleMarkAsReadAndUnread(notification.id)}
												variant='ghost'
												size='sm'
												className='text-xs'
											>
												{enableLoading === notification.id ? (
													<Loader2 className='mr-2 h-4 w-4 animate-spin' />
												) : (
													'Mark as unread'
												)}
											</Button>
										) : (
											<Button
												variant='ghost'
												onClick={() => handleMarkAsReadAndUnread(notification.id)}
												size='sm'
												className='text-xs'
											>
												{enableLoading === notification.id ? (
													<Loader2 className='mr-2 h-4 w-4 animate-spin' />
												) : (
													'Mark as read'
												)}
											</Button>
										)}
									</div>

									<div className='mt-2 flex items-center gap-4'>
										<p className='text-xs text-muted-foreground'>{notification.created_at}</p>
										{notification.url && (
											<Button variant='link' size='sm' className='h-auto p-0 text-xs'>
												<a href={notification.url} target='_blank' rel='noopener noreferrer'>
													View
												</a>
											</Button>
										)}
									</div>
								</div>
							</div>
						))
					) : (
						<div className='flex items-center justify-center'>
							<p>No notifications found</p>
						</div>
					)}

					{/* Task Notification */}
					{/* <div className='flex items-start gap-4 rounded-lg border p-4 hover:bg-accent/50'>
						<div className='flex h-10 w-10 items-center justify-center rounded-full bg-primary/10'>
							<FileText className='h-5 w-5 text-primary' />
						</div>
						<div className='flex-1'>
							<div className='flex items-start justify-between gap-4'>
								<div>
									<p className='font-medium'>Daily Log Update Required</p>
									<p className='text-sm text-muted-foreground'>
										New daily log entry for "Downtown Office Complex" requires your review
									</p>
								</div>
								<Button variant='ghost' size='sm' className='text-xs'>
									Mark as read
								</Button>
							</div>
							<div className='mt-2 flex items-center gap-4'>
								<p className='text-xs text-muted-foreground'>5 hours ago</p>
								<Button variant='link' size='sm' className='h-auto p-0 text-xs'>
									View Log
								</Button>
							</div>
						</div>
					</div> */}

					{/* Team Notification */}
					{/* <div className='flex items-start gap-4 rounded-lg border p-4 hover:bg-accent/50'>
						<div className='flex h-10 w-10 items-center justify-center rounded-full bg-primary/10'>
							<Users className='h-5 w-5 text-primary' />
						</div>
						<div className='flex-1'>
							<div className='flex items-start justify-between gap-4'>
								<div>
									<p className='font-medium'>New Team Member Added</p>
									<p className='text-sm text-muted-foreground'>
										John Doe has joined the Downtown Office Complex project team
									</p>
								</div>
								<Button variant='ghost' size='sm' className='text-xs'>
									Mark as read
								</Button>
							</div>
							<div className='mt-2 flex items-center gap-4'>
								<p className='text-xs text-muted-foreground'>1 day ago</p>
								<Button variant='link' size='sm' className='h-auto p-0 text-xs'>
									View Team
								</Button>
							</div>
						</div>
					</div> */}

					{/* Calendar Notification */}
					{/* <div className='flex items-start gap-4 rounded-lg border p-4 hover:bg-accent/50'>
						<div className='flex h-10 w-10 items-center justify-center rounded-full bg-primary/10'>
							<Calendar className='h-5 w-5 text-primary' />
						</div>
						<div className='flex-1'>
							<div className='flex items-start justify-between gap-4'>
								<div>
									<p className='font-medium'>Upcoming Project Milestone</p>
									<p className='text-sm text-muted-foreground'>
										Foundation completion milestone for Downtown Office Complex is due tomorrow
									</p>
								</div>
								<Button variant='ghost' size='sm' className='text-xs'>
									Mark as read
								</Button>
							</div>
							<div className='mt-2 flex items-center gap-4'>
								<p className='text-xs text-muted-foreground'>2 days ago</p>
								<Button variant='link' size='sm' className='h-auto p-0 text-xs'>
									View Calendar
								</Button>
							</div>
						</div>
					</div> */}
				</div>
			</div>
		</>
	);
}

NotificationsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
