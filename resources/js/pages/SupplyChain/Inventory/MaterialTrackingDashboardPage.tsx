import _app from '@/pages/_app';
import React from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import PurchaseRequestList from '@/components/supply-chain/procurements/purchase-request/PurchaseRequestList';
import { RFQTable } from '@/components/supply-chain/procurements/rfqs/RFQTable';
import RFQList from '@/components/supply-chain/procurements/rfqs/RFQList';
import { StockListMainContent } from '@/components/supply-chain/inventory/inventory-stocks/StockListMainContent';
import { WarehouseListMainContent } from '@/components/supply-chain/inventory/warehouse/WarehouseListMainContent';
import GoodReceiptListTable from '@/components/supply-chain/material-tracking/good-receipt/GoodReceiptListTable';
import DeliveryNoteListTable from '@/components/supply-chain/material-tracking/delivery-note/DeliveryNoteListTable';
import IssueReturnListTable from '@/components/supply-chain/material-tracking/material-issue-return/IssueReturnListTable';
import PhysicalVerifyListTable from '@/components/supply-chain/material-tracking/physical-verification/PhysicalVerifyListTable';

export default function MaterialTrackingDashboardPage() {
	return (
		<>
			<Head title='Material Tracking Dashboard' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Material Tracking Dashboard</h2>
						<p className='text-muted-foreground'>
							Manage material tracking such as goods receipt, delivery note, material issue return etc.
						</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className='grid grid-cols-7 gap-4'>
					<Card className='col-span-7'>
						<CardContent className={'mt-4'}>
							<div className='flex w-full flex-col gap-6'>
								<Tabs defaultValue='goods' className='w-full'>
									<TabsList className='inline-block justify-start gap-4'>
										<TabsTrigger
											value='goods'
											className='rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
										>
											Goods Receipt
										</TabsTrigger>
										<TabsTrigger
											value='delivery'
											className='rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
										>
											Delivery Note
										</TabsTrigger>
										<TabsTrigger
											value='material-issue'
											className='rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
										>
											Material Issue Return
										</TabsTrigger>
										<TabsTrigger
											value='physical-verify'
											className='rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
										>
											Physical Verification
										</TabsTrigger>
									</TabsList>

									<TabsContent value='goods' className='w-full'>
										<GoodReceiptListTable />
									</TabsContent>
									<TabsContent value='delivery' className='w-full'>
										<DeliveryNoteListTable />
									</TabsContent>
									<TabsContent value='material-issue' className='w-full'>
										<IssueReturnListTable />
									</TabsContent>
									<TabsContent value='physical-verify' className='w-full'>
										<PhysicalVerifyListTable />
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

MaterialTrackingDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
