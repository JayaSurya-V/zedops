import React, { useEffect } from 'react';
import { ListTodo, Plus, ShieldAlert, Tractor } from 'lucide-react';
import { Button } from '@/components/ui';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import SurveyTemplateList from '@/components/settings/SurveyTemplate/SurveyTemplateList';
import { router } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';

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

export default function SurveyTemplateMain() {
	const [openSurveyDrawer, setOpenSurveyDrawer] = React.useState(false);
	const { auth } = usePage<{ auth: Auth }>().props;

	// Return null if user has no access
	if (auth.user.permissions.includes('survey_template.none')) {
		return null;
	}

	// Read-only mode
	const isReadOnly = auth.user.permissions.includes('survey_template.read-only');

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
							<span className='font-medium text-gray-800'>Survey Template</span>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</div>

			<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
				<div className='flex'>
					<div className='items-center justify-between px-6 pb-3'>
						<h1 className='mt-4 text-2xl font-bold tracking-tight'>Survey Template</h1>
						<span className='text-sm text-gray-500'>
							Manage your survey templates here. You can add, edit, or delete templates as needed.
						</span>
					</div>
					{!isReadOnly && (
						<div className='my-auto ml-auto mr-6'>
							<Button
								variant={'default'}
								onClick={() => {
								router.visit('/settings/survey-template/create');
							}}
						>
							<Plus />
							Create Survey Template
						</Button>
					</div>
				)}
			</div>

				<SurveyTemplateList />
			</div>
		</div>
	);
}
