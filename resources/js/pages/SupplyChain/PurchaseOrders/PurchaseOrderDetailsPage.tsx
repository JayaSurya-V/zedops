import _app from '@/pages/_app';
import React from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import BackButton from '@/components/A_shared/BackButton';
import { Button } from '@/components/ui';
import { PencilSquareIcon } from '@heroicons/react/24/solid';
import { PODetailsCard } from '@/components/supply-chain/purchase-orders/details/PODetailsCard';
import { PODetailsMainContent } from '@/components/supply-chain/purchase-orders/details/PODetailsMainContent';
import { LineItemStatusMainContent } from '@/components/supply-chain/purchase-orders/details/LineItemStatusMainContent';

const PO_DETAILS = [
	{ name: 'PO ID', value: 'PO-1011001' },
	{ name: 'Project Name', value: 'AIIMS Medical College, Phase 1' },
	{ name: 'Vendor', value: 'Ramco Cements' },
	{ name: 'Estimate Delivery Date', value: '20 July 2025 - 11:00 AM' },
	{ name: 'Line Items', value: '05 items' },
	{ name: 'Delivery Status', value: 'Partially Delivered' },
];

export default function PurchaseOrderDetailsPage() {
	return (
		<>
			<Head title='View and Send RFQ' />
			<div className='mx-auto flex-1 space-y-4 p-8 px-16 pt-6 sm:px-16 lg:px-8'>
				<div className='mb-6 flex items-center'>
					<BackButton label='' to='/settings/purchase-orders' />
					<div className='ml-4'>
						<h2 className='text-3xl font-bold'>Purchase Order: PO-10010</h2>
						<p className='text-muted-foreground'>Here, you can view and manage the purchase order</p>
					</div>
					<div className='ml-auto space-x-2'></div>
				</div>

				<div className='grid grid-cols-7 gap-4'>
					<Card className='col-span-7'>
						<CardContent className={'mt-4'}>
							<div className='flex w-full flex-col gap-4'>
								<Tabs defaultValue='po-details' className='w-full'>
									<div className='mb-2 flex items-center justify-between'>
										<TabsList className='flex w-1/3'>
											<TabsTrigger
												value='po-details'
												className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
											>
												PO Details
											</TabsTrigger>
											<TabsTrigger
												value='line-item-status'
												className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
											>
												Line Item Details
											</TabsTrigger>
										</TabsList>

										<div className='flex gap-2'>
											<Button variant='default'>
												<PencilSquareIcon className='mr-1 h-4 w-4' />
												Edit PO
											</Button>
										</div>
									</div>

									<PODetailsCard poDetails={PO_DETAILS} />

									<TabsContent value='po-details' className='w-full'>
										<PODetailsMainContent />
									</TabsContent>
									<TabsContent value='line-item-status' className='w-full'>
										<LineItemStatusMainContent />
									</TabsContent>
								</Tabs>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</>
	);
}

PurchaseOrderDetailsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
