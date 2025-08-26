import _app from '@/pages/_app';
import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import { AppTabs, Tab } from '@/components/A_shared/AppTabs';
import PurchaseRequestList from '@/components/requests/purchase-request/PurchaseRequestList';

export default function PurchaseRequestDashboardPage() {
	const { url } = usePage();

	const tabs: Tab[] = [
		{ label: 'Material Requests', route: '/material-request', active: url === '/material-request' },
		{ label: 'Transfer Request', route: '/transfer-request', active: url === '/transfer-request' },
		{ label: 'Purchase Request', route: '/purchase-request', active: url === '/purchase-request' },
	];

	return (
		<>
			<Head title='Purchase Request Dashboard' />
			<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Purchase Request Dashboard</h2>
						<p className='text-muted-foreground'>Manage all your purchase request</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<div className='flex w-full flex-col'>
						<div className=''>
							<AppTabs tabs={tabs} />

							<PurchaseRequestList/>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}

PurchaseRequestDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
