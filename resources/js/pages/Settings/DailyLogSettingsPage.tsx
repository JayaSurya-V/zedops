import _app from '@/pages/_app';
import React, { Suspense, useState } from 'react';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Link, usePage } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info, Plus } from 'lucide-react';
import { Button } from '@/components/ui';
import MaterialList from '@/components/settings/DailyLog/Materials/MaterialList';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import MaterialForm from '@/components/settings/DailyLog/Materials/MaterialForm';
import EquipmentForm from '@/components/settings/DailyLog/Equipments/EquipmentForm';
import EquipmentList from '@/components/settings/DailyLog/Equipments/EquipmentList';
import MaterialCategoryListDialog from '@/components/settings/Materials/MaterialCategoryListDialog';

export default function DailyLogSettingsPage() {
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				permissions: string[];
			};
		};
	};
	const [openMaterialDrawer, setOpenMaterialDrawer] = useState(false);
	const [openEquipmentDrawer, setOpenEquipmentDrawer] = useState(false);

	return (
		<div className='px-8'>
			<Suspense fallback={<div>Loading...</div>}>
				<div className='mx-auto mt-2 max-w-5xl pb-12'>
					<div className='mb-6 ml-1'>
						<Breadcrumb>
							<BreadcrumbList>
								<BreadcrumbItem>
									<BreadcrumbLink>
										<Link href='/settings'>Settings</Link>
									</BreadcrumbLink>
								</BreadcrumbItem>
								<BreadcrumbSeparator />
								<BreadcrumbItem>
									<BreadcrumbLink>
										<Link href='/settings/daily-logs'>Daily Logs</Link>
									</BreadcrumbLink>
								</BreadcrumbItem>
							</BreadcrumbList>
						</Breadcrumb>
					</div>

					<Card className='mb-6'>
						<CardHeader>
							<CardTitle>Daily Logs Module Settings</CardTitle>
							<CardDescription>Configure settings for the Daily Logs module</CardDescription>
						</CardHeader>
						<CardContent>
							<Alert className='mb-6'>
								<Info className='h-4 w-4' />
								<AlertTitle>Daily Logs Configuration</AlertTitle>
								<AlertDescription>
									Manage the settings for daily log entries and reports.
								</AlertDescription>
							</Alert>
						</CardContent>
					</Card>

					<Card className='mb-6'>
						<CardHeader>
							<CardTitle>Daily Logs Material Settings</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
								<div className='flex'>
									<div className='items-center justify-between px-6 pb-3'>
										<h1 className='mt-4 text-2xl font-bold tracking-tight'>Material Settings</h1>
										<span className='text-sm text-gray-500'>
											Manage your material settings here.
										</span>
									</div>

									<div className='my-auto ml-auto mr-6 flex space-x-2'>
										{/* <MaterialCategoryListDialog /> */}
										{!auth.user.permissions.includes('projects.dailylog.read-only') && (
											<Button onClick={() => setOpenMaterialDrawer(true)}>
												<Plus />
												Add
											</Button>
										)}
									</div>
								</div>
								<MaterialList />
							</div>
							<DrawerWrapperRight
								open={openMaterialDrawer}
								setOpen={setOpenMaterialDrawer}
								title='Add Material'
								children={<MaterialForm setOpen={setOpenMaterialDrawer} />}
							/>
						</CardContent>
					</Card>

					<Card className='mb-6'>
						<CardHeader>
							<CardTitle>Daily Logs Equipment Settings</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
								<div className='flex'>
									<div className='items-center justify-between px-6 pb-3'>
										<h1 className='mt-4 text-2xl font-bold tracking-tight'>Equipment Settings</h1>
										<span className='text-sm text-gray-500'>
											Manage your equipment settings here.
										</span>
									</div>

									<div className='my-auto ml-auto mr-6'>
										{!auth.user.permissions.includes('projects.dailylog.read-only') && (
											<Button onClick={() => setOpenEquipmentDrawer(true)}>
												<Plus />
												Add
											</Button>
										)}
									</div>
								</div>
								<EquipmentList />
							</div>
							<DrawerWrapperRight
								open={openEquipmentDrawer}
								setOpen={setOpenEquipmentDrawer}
								title='Add Equipment'
								children={<EquipmentForm setOpen={setOpenEquipmentDrawer} />}
							/>
						</CardContent>
					</Card>
				</div>
			</Suspense>
		</div>
	);
}

DailyLogSettingsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
