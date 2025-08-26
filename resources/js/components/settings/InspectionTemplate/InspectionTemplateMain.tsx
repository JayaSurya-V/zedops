import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { router, usePage } from '@inertiajs/react';
import InspectionTemplateList from '@/components/settings/InspectionTemplate/InspectionTemplateList';

interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

export default function InspectionTemplateMain() {
	const { auth } = usePage<{ auth: Auth }>().props;
	const [openInspectionDrawer, setOpenInspectionDrawer] = React.useState(false);

	// Return null if user has no access
	if (auth.user.permissions.includes('inspection_template.none')) {
		return null;
	}

	// Read-only mode
	const isReadOnly = auth.user.permissions.includes('inspection_template.read-only');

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
							<span className='font-medium text-gray-800'>Inspection Template</span>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</div>

			<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
				<div className='flex'>
					<div className='items-center justify-between px-6 pb-3'>
						<h1 className='mt-4 text-2xl font-bold tracking-tight'>Inspection Template</h1>
						<span className='text-sm text-gray-500'>
							Manage your inspection templates here. You can {isReadOnly ? 'view' : 'add, edit, or delete'} templates.
						</span>
					</div>

					{!isReadOnly && (
						<div className='my-auto ml-auto mr-6'>
							<Button
								variant={'default'}
								onClick={() => router.visit('/settings/inspection-template/create')}
							>
								<Plus className='mr-2 h-4 w-4' />
								Create Inspection Template
							</Button>
						</div>
					)}
				</div>

				<InspectionTemplateList />
			</div>
		</div>
	);
}
