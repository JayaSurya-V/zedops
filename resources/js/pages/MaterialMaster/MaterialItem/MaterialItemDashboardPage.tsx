import _app from '@/pages/_app';
import React, { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { AppTabs, Tab } from '@/components/A_shared/AppTabs';
import { MaterialCategory } from '@/interface/material-categories.interface';
import { MaterialMasterList } from '@/components/material-master/materials/MaterialMasterList';
import { MaterialMasterItemInterface } from '@/interface/material-item.interface';

interface PageProps {
	mainCategories: MaterialCategory;
	materials: MaterialMasterItemInterface[];
}

export default function MaterialItemDashboardPage() {
	const { url } = usePage();
	const { mainCategories, materials } = usePage().props as unknown as PageProps;

	const tabs: Tab[] = [
		{
			label: 'Category List',
			route: '/material-master/category-list',
			active: url === '/material-master/category-list',
		},
		{
			label: 'Material Item List',
			route: '/material-master/material-list',
			active: url === '/material-master/material-list',
		},
	];

	return (
		<>
			<Head title='Material Items Dashboard' />
			<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Material Items Dashboard</h2>
						<p className='text-muted-foreground'>Manage all material items here.</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<div className='flex w-full flex-col'>
						<div className=''>
							<AppTabs tabs={tabs} />

							<div className='mt-3'>
								<MaterialMasterList mainCategories={mainCategories} materials={materials} />
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}

MaterialItemDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
