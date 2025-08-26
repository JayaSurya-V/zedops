import React from 'react';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CreateRequestTypeDialog from '@/components/settings/RequestType/CreateRequestTypeDialog';
import RequestTypeList from '@/components/settings/RequestType/RequestTypeList';
import { EmptyCard } from '@/components/A_shared/EmptyCard';

// Assuming 'auth' is available globally. If passed via props, destructure from props.
import { usePage } from '@inertiajs/react';

export default function RequestTypeMain() {
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				permissions: string[];
			};
		};
	};

	const permissions = auth?.user?.permissions || [];

	if (permissions.includes('request_type_template.none')) {
		// User has no access to this page
		return null;
	}

	const isReadOnly = permissions.includes('request_type_template.read-only');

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
							<span className='font-medium text-gray-800'>Request Type</span>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</div>

			<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
				<div className='flex'>
					<div className='items-center justify-between px-6 pb-3'>
						<h1 className='mt-4 text-2xl font-bold tracking-tight'>Request Type</h1>
						<span className='text-sm text-gray-500'>Manage your request type here.</span>
					</div>

					{/* Only show create button if user is NOT read-only */}
					{!isReadOnly && (
						<div className='my-auto ml-auto mr-6'>
							<CreateRequestTypeDialog />
						</div>
					)}
				</div>

				<div className='mx-6 mb-6 mt-3'>
					<Tabs defaultValue='types'>
						<TabsList className='grid w-[400px] grid-cols-1'>
							<TabsTrigger value='types'>Types</TabsTrigger>
						</TabsList>

						<TabsContent value='types' className='w-full'>
							<RequestTypeList />
						</TabsContent>
					</Tabs>
				</div>
			</div>
		</div>
	);
}
