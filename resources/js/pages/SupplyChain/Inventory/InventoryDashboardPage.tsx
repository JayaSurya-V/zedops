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

export default function InventoryDashboardPage() {
	return (
		<>
			<Head title='Inventory Dashboard' />
			<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Inventory Dashboard</h2>
						<p className='text-muted-foreground'>
							Manage your inventory stock entries and exits efficiently.
						</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<div className='flex w-full flex-col'>
						<Tabs defaultValue='stock' className='w-full'>
							<TabsList className='flex w-1/3'>
								<TabsTrigger
									value='stock'
									className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
								>
									Stock Details
								</TabsTrigger>
								<TabsTrigger
									value='warehouse'
									className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
								>
									Warehouse Details
								</TabsTrigger>
							</TabsList>

							<TabsContent value='stock' className='w-full'>
								<StockListMainContent />
							</TabsContent>
							<TabsContent value='warehouse' className='w-full'>
								<WarehouseListMainContent />
							</TabsContent>
						</Tabs>
					</div>
				</div>
			</div>
		</>
	);
}

InventoryDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
