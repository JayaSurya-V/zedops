import _app from '@/pages/_app';
import React, { Suspense } from 'react';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Link, usePage } from '@inertiajs/react';
import CustomForms from '../DynamicForms/CustomForms';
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

export default function ProjectManagementSettingsPage({ modules }: { modules: Module }) {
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
										<Link href='/settings/project-management'>Project Management</Link>
									</BreadcrumbLink>
								</BreadcrumbItem>
							</BreadcrumbList>
						</Breadcrumb>
					</div>

					<Card className='mb-6'>
						<CardHeader>
							<CardTitle>Project Management Modules Settings</CardTitle>
							<CardDescription>
								Configure form fields and settings for different project management modules
							</CardDescription>
						</CardHeader>
						<CardContent>
							<Alert className='mb-6'>
								<Info className='h-4 w-4' />
								<AlertTitle>Form Configuration</AlertTitle>
								<AlertDescription>
									Customize form fields for Project Management module. Changes will affect how data is
									collected and displayed in the directory.
								</AlertDescription>
							</Alert>

							<div className='mt-6'>
								<div className='mb-4 flex items-center justify-between'>
									<h2 className='text-lg font-semibold'>Project Form Settings</h2>
									<span className='text-sm text-gray-500'>
										Last updated: {getLastUpdatedDate(modules)}
									</span>
								</div>

								<Card>
									<CardContent className='p-6'>
										<CustomForms
											enabledSave={!auth.user.permissions.includes('projects.read-only')}
											moduleName='project_form'
											formFields={modules?.form_fields}
										/>
									</CardContent>
								</Card>
							</div>
						</CardContent>
					</Card>
				</div>
			</Suspense>
		</div>
	);
}

ProjectManagementSettingsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
