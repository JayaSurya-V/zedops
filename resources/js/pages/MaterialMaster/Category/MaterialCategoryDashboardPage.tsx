import _app from '@/pages/_app';
import React, { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { AppTabs, Tab } from '@/components/A_shared/AppTabs';
import { MMCategoryList } from '@/components/material-master/categories/MMCategoryList';
import { MMSubCategoryList } from '@/components/material-master/categories/MMSubCategoryList';
import { MaterialCategory } from '@/interface/material-categories.interface';

interface PageProps {
	mainCategories: MaterialCategory;
}

export default function MaterialCategoryDashboardPage() {
	const { url } = usePage();

	const { mainCategories } = usePage().props as unknown as PageProps;
	const [selectedCategoryId, setSelectedCategoryId] = useState<number>(() => {
        return mainCategories.data.length > 0 ? mainCategories.data[0].id : 0;
    });
    const selectedCategory = mainCategories.data.find(cat => cat.id === selectedCategoryId);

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
			<Head title='Material Category Dashboard' />
			<div className='flex-1 space-y-4 p-6 pt-6'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold'>Material Category Dashboard</h2>
						<p className='text-muted-foreground'>Manage all material categories here.</p>
					</div>
					<div className='flex items-center gap-4'>
						<></>
					</div>
				</div>

				<div className={'rounded-lg border bg-white p-3'}>
					<div className='flex w-full flex-col'>
						<div className=''>
							<AppTabs tabs={tabs} />

							<div className='mt-3 grid grid-cols-12 gap-3'>
								<div className='col-span-6'>
									<MMCategoryList
										selectedCategoryId={selectedCategoryId}
										onSelect={setSelectedCategoryId}
										mainCategories={mainCategories}
									/>
								</div>
								<div className='col-span-6'>
									<MMSubCategoryList mainCategory={selectedCategory} />
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}

MaterialCategoryDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
