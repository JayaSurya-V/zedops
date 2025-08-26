import React, { useEffect } from 'react';
import { ListTodo, Plus, ShieldAlert, Tractor } from 'lucide-react';
import { Button } from '@/components/ui';
import WorkLogsWLList from '@/components/A_daily-logs/work-logs/WorkLogsWLList';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import WorkLogWLForm from '@/components/A_daily-logs/work-logs/WorkLogWLForm';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import UOMList from '@/components/settings/uom/UOMList';
import UOMForm from '@/components/settings/uom/UOMForm';

export default function UOMMain() {
	const [openUOMDrawer, setOpenUOMDrawer] = React.useState(false);

	return (
		<div className='px-3'>
			<div className='mb-6 ml-1'>
				<Breadcrumb>
					<BreadcrumbList>
						<BreadcrumbItem>
							<BreadcrumbLink href='/settings'>Settings</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbSeparator />
						<BreadcrumbItem>
							<span className='font-medium text-gray-800'>Unit of Measures</span>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</div>

			<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
				<div className='flex'>
					<div className='items-center justify-between px-6 pb-3'>
						<h1 className='mt-4 text-2xl font-bold tracking-tight'>Unit of Measures</h1>
						<span className='text-sm text-gray-500'>Manage your unit of measures here.</span>
					</div>

					<div className='my-auto ml-auto mr-6'>
						<Button variant={'default'} onClick={() => setOpenUOMDrawer(true)}>
							<Plus />
							Add
						</Button>
					</div>
				</div>

				<UOMList />
			</div>

			<DrawerWrapperRight
				open={openUOMDrawer}
				setOpen={setOpenUOMDrawer}
				title='Add UOM'
				children={<UOMForm setOpen={setOpenUOMDrawer} />}
			/>
		</div>
	);
}
