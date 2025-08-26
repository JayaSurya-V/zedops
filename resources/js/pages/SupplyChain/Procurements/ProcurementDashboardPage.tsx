import _app from '@/pages/_app';
import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import PurchaseRequestList from '@/components/supply-chain/procurements/purchase-request/PurchaseRequestList';
import RFQList from '@/components/supply-chain/procurements/rfqs/RFQList';
import { AppTabs, Tab } from '@/components/A_shared/AppTabs';

export default function ProcurementDashboardPage() {
	const { url } = usePage();

	const tabs: Tab[] = [
		{
			label: 'All POs',
			route: '/supply-chain/procurements',
			active: url.startsWith('/supply-chain/procurements') && !url.includes('/create'),
		},
		{ label: 'Create PO', route: '/purchase-orders/create', active: url === '/purchase-orders/create' },
		{ label: 'PO Status', route: '/purchase-orders/status', active: url === '/purchase-orders/status' },
	];

	return (
		<>
			<Head title='Procurement Dashboard' />
			<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Procurement Dashboard</h2>
						<p className='text-muted-foreground'>
							Manage material requests, RFQs, quotes, and vendor selection
						</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<div className='flex w-full flex-col'>
						<Tabs defaultValue='material-requests' className='w-full'>
							<TabsList className='flex w-1/3'>
								<TabsTrigger
									value='material-requests'
									className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
								>
									Purchase Requests
								</TabsTrigger>
								<TabsTrigger
									value='rfqs-list'
									className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
								>
									RFQs List
								</TabsTrigger>
							</TabsList>

							<TabsContent value='material-requests' className='w-full'>
								<PurchaseRequestList />
							</TabsContent>
							<TabsContent value='rfqs-list' className='w-full'>
								<RFQList />
							</TabsContent>
						</Tabs>
					</div>
				</div>
			</div>
		</>
	);
}

ProcurementDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
