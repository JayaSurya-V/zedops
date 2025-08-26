import _app from '@/pages/_app';
import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import { AppTabs, Tab } from '@/components/A_shared/AppTabs';
import TransferRequestList from '@/components/requests/transfer-request/TransferRequestList';

export default function TransferRequestDashboardPage() {
	const { url } = usePage();

	const tabs: Tab[] = [
		{ label: 'Material Requests', route: '/material-request', active: url === '/material-request' },
		{ label: 'Transfer Request', route: '/transfer-request', active: url === '/transfer-request' },
		{ label: 'Purchase Request', route: '/purchase-request', active: url === '/purchase-request' },
	];

	return (
		<>
			<Head title='Transfer Request Dashboard' />
			<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Transfer Request Dashboard</h2>
						<p className='text-muted-foreground'>Manage all your transfer request</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<div className='flex w-full flex-col'>
						<div className=''>
							<AppTabs tabs={tabs} />

							<TransferRequestList />
						</div>
					</div>
				</div>
			</div>
		</>
	);
}

TransferRequestDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
