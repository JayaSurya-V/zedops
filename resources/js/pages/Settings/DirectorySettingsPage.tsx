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
import CustomForms from '../DynamicForms/CustomForms';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

interface FormField {
	label: string;
	description: string;
	placeholder: string;
	className: string;
	name: string;
	type: string;
	required: boolean;
	disabled: boolean;
}

interface Module {
	id: number;
	module_name: string;
	form_fields: string;
	created_by: number;
	updated_by: number | null;
	created_at: string;
	updated_at: string;
}

interface Modules {
	employees_form: Module;
	vendors_form: Module;
	customers_form: Module;
	contractors_form: Module;
}

export default function DirectorySettingsPage({ modules }: { modules: Modules }) {
	const [activeTab, setActiveTab] = useState('employee');
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				permissions: string[];
			};
		};
	};

	const getLastUpdatedDate = (module?: Module) => {
		if (!module) return 'Not available';

		try {
			return new Date(module.updated_at || module.created_at).toLocaleDateString('en-US', {
				year: 'numeric',
				month: 'long',
				day: 'numeric',
			});
		} catch (error) {
			return 'Not available';
		}
	};

	const currentModule = modules?.[`${activeTab}_form` as keyof Modules];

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
										<Link href='/settings/directory'>Directory</Link>
									</BreadcrumbLink>
								</BreadcrumbItem>
							</BreadcrumbList>
						</Breadcrumb>
					</div>

					<Card className='mb-6'>
						<CardHeader>
							<CardTitle>Directory Modules Settings</CardTitle>
							<CardDescription>
								Configure form fields and settings for different directory modules
							</CardDescription>
						</CardHeader>
						<CardContent>
							<Alert className='mb-6'>
								<Info className='h-4 w-4' />
								<AlertTitle>Form Configuration</AlertTitle>
								<AlertDescription>
									Customize form fields for each directory module. Changes will affect how data is
									collected and displayed in the directory.
								</AlertDescription>
							</Alert>

							<div className='mt-6'>
								<Tabs
									defaultValue='employee'
									className='w-full'
									onValueChange={value => setActiveTab(value)}
								>
									<div className='mb-4 flex items-center justify-between'>
										<h2 className='text-lg font-semibold'>
											{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Form Settings
										</h2>
										<span className='text-sm text-gray-500'>
											Last updated: {getLastUpdatedDate(currentModule)}
										</span>
									</div>

									<TabsList className='mb-6 grid w-full grid-cols-4'>
										{!auth.user.permissions.includes('directory.employee.none') && (
											<TabsTrigger value='employee'>Employees</TabsTrigger>
										)}
										{!auth.user.permissions.includes('directory.vendor.none') && (
											<TabsTrigger value='vendor'>Vendors</TabsTrigger>
										)}
										{!auth.user.permissions.includes('directory.customer.none') && (
											<TabsTrigger value='customer'>Clients</TabsTrigger>
										)}
										{!auth.user.permissions.includes('directory.contractor.none') && (
											<TabsTrigger value='contractor'>Contractors</TabsTrigger>
										)}
									</TabsList>

									<Card>
										<CardContent className='p-6'>
											{!auth.user.permissions.includes('directory.employee.none') && (
												<TabsContent value='employee'>
													<CustomForms
														moduleName='employees_form'
														formFields={modules?.employees_form?.form_fields}
														enabledSave={
															!auth.user.permissions.includes(
																'directory.employee.read-only'
															)
														}
													/>
												</TabsContent>
											)}
											{!auth.user.permissions.includes('directory.vendor.none') && (
												<TabsContent value='vendor'>
													<CustomForms
														moduleName='vendors_form'
														formFields={modules?.vendors_form?.form_fields}
														enabledSave={
															!auth.user.permissions.includes(
																'directory.vendor.read-only'
															)
														}
													/>
												</TabsContent>
											)}
											{!auth.user.permissions.includes('directory.customer.none') && (
												<TabsContent value='customer'>
													<CustomForms
														moduleName='clients_form'
														formFields={modules?.customers_form?.form_fields}
														enabledSave={
															!auth.user.permissions.includes(
																'directory.customer.read-only'
															)
														}
													/>
												</TabsContent>
											)}
											{!auth.user.permissions.includes('directory.contractor.none') && (
												<TabsContent value='contractor'>
													<CustomForms
														moduleName='contractors_form'
														formFields={modules?.contractors_form?.form_fields}
														enabledSave={
															!auth.user.permissions.includes(
																'directory.contractor.read-only'
															)
														}
													/>
												</TabsContent>
											)}
										</CardContent>
									</Card>
								</Tabs>
							</div>
						</CardContent>
					</Card>
				</div>
			</Suspense>
		</div>
	);
}

DirectorySettingsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
