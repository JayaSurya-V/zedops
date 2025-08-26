import _app from '@/pages/_app';
import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import RecentPOsList from '@/components/supply-chain/purchase-orders/RecentPOsList';
import { Button } from '@/components/ui';
import { Plus } from 'lucide-react';
import POStats from '@/components/supply-chain/purchase-orders/POStats';

export default function PurchaseOrderDashboardPage() {
	return (
		<>
			<Head title='Purchase Order Dashboard' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='flex items-center justify-between space-y-2'>
					<div className={'ml-3'}>
						<h2 className='text-3xl font-bold'>Purchase Order Dashboard</h2>
						<p className='text-muted-foreground'>
							Manage purchase orders and vendor interactions efficiently
						</p>
					</div>
				</div>

				<div className='rounded-lg border bg-white p-3'>
					<div className={'rounded-lg border bg-gray-100 p-3'}>
						<div className='mb-4 flex items-start justify-between'>
							<div className='ml-3'>
								<div className='text-base font-bold'>Purchase Order</div>
								<div className='mt-1 text-sm font-medium text-gray-500'>
									Manage your recent purchase orders and track their status
								</div>
							</div>

							<div className='ml-auto'>
								<Button onClick={() => router.get('/settings/purchase-order/create')}>
									<Plus className='h-4 w-4' />
									Create New PO
								</Button>
							</div>
						</div>

						<div className='space-y-3'>
							<POStats />
							<RecentPOsList />
						</div>
					</div>
				</div>
			</div>

			{/*<div className='container mx-auto space-y-4 -mt-2'>*/}
			{/*	<POStats />*/}

			{/*	<div className='items-start gap-4'>*/}
			{/*		<div className=''>*/}
			{/*			<Card className='h-auto'>*/}
			{/*				<CardHeader>*/}
			{/*					<div className='flex'>*/}
			{/*						<div className=''>*/}
			{/*							<CardTitle>All Purchase Orders</CardTitle>*/}
			{/*							<div className={'mt-2 text-sm text-muted-foreground'}>*/}
			{/*								Manage your recent purchase orders and track their status*/}
			{/*							</div>*/}
			{/*						</div>*/}

			{/*						<div className='ml-auto'>*/}
			{/*							<Button onClick={() => router.get('/settings/purchase-order/create')}>*/}
			{/*								<Plus className='h-4 w-4' />*/}
			{/*								Create New PO*/}
			{/*							</Button>*/}
			{/*						</div>*/}
			{/*					</div>*/}
			{/*				</CardHeader>*/}
			{/*				<CardContent>*/}
			{/*					<div className='mb-4 flex items-center justify-between'></div>*/}
			{/*					<RecentPOsList />*/}
			{/*				</CardContent>*/}
			{/*			</Card>*/}
			{/*		</div>*/}

			{/*		<div className='col-span-5'>/!*<QuickActionsProcure />*!/</div>*/}
			{/*	</div>*/}
			{/*</div>*/}
		</>
	);
}

PurchaseOrderDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
