import _app from '@/pages/_app';
import React from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';

import CreateRequestList from '@/components/supply-chain/correspondence/CreateRequestList';
import AllRequestList from '@/components/supply-chain/correspondence/AllRequestList';
import TodoRequestList from '@/components/supply-chain/correspondence/TodoRequestList';
import { useProjectStore } from '@/stores';

export default function RequestDashboardPage() {
	const { selectedProject } = useProjectStore();
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };

	// If user has no access, show nothing or a message
	if (auth?.user?.permissions?.includes('request_dashboard.none')) {
		return (
			<div className='flex h-screen items-center justify-center'>
				<p className='text-lg font-semibold text-muted-foreground'>You do not have access to the Request Dashboard.</p>
			</div>
		);
	}

	return (
		<>
			<Head title='Request Dashboard' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold capitalize tracking-tight'>
							Request Dashboard{' '}
							<span className='text-lg'>
								{' '}
								{selectedProject?.project_name ? `for ${selectedProject?.project_name} project` : ''}
							</span>
						</h2>
						<p className='text-muted-foreground'>Manage and track all your requests in one place.</p>
					</div>
					<div className='flex items-center gap-4'>
						{!auth?.user?.permissions?.includes('request_dashboard.read-only') && (
							<Button
								variant='outline'
								onClick={() => {
									router.get('/settings/request-type');
								}}
							>
								<Settings className='mr-2 h-4 w-4' />
								Configure Request Types
							</Button>
						)}
					</div>
				</div>

				<div className='grid grid-cols-12 gap-4'>
					<Card className='col-span-5'>
						<CardHeader>
							<CardTitle>Create Request</CardTitle>
							<CardDescription>Select a project and create a new request for it.</CardDescription>
						</CardHeader>
						<CardContent>
							<CreateRequestList />
						</CardContent>
					</Card>
					<Card className='col-span-7'>
						<CardHeader>
							<CardTitle>Pending Request</CardTitle>
							<CardDescription>Select a project and complete your pending request.</CardDescription>
						</CardHeader>
						<CardContent>
							<TodoRequestList />
						</CardContent>
					</Card>
				</div>

				<div className='grid grid-cols-7 gap-4'>
					<Card className='col-span-7'>
						<CardHeader>
							<CardTitle>All Request</CardTitle>
							<CardDescription>View and manage all requests for your projects.</CardDescription>
						</CardHeader>
						<CardContent>
							<AllRequestList />
						</CardContent>
					</Card>
				</div>
			</div>
		</>
	);
}

// Wrap with app layout
RequestDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
