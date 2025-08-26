import _app from '@/pages/_app';
import React from 'react';
import InspectionTemplateMain from '@/components/settings/InspectionTemplate/InspectionTemplateMain';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { usePage } from '@inertiajs/react';
import InspectionTemplateForm from '@/components/settings/InspectionTemplate/InspectionTemplateForm';
import { Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui';

export default function CreateEditInspectionTemplatePage() {
	const { url } = usePage();
	const segments = url.split('/').filter(Boolean);
	const title = segments[segments.length - 1];

	const getLastUpdatedDate = (module?: any) => {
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
		<div className='mx-auto space-y-6 py-8 sm:px-6 lg:px-8'>
			<div className='px-3'>
				<div className='mb-6 ml-1'>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem>
								<BreadcrumbLink href='/settings'>Settings</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbLink href='/settings/inspection-template'>Inspection Template</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<span className='font-medium capitalize text-gray-800'>{title} Template</span>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>

				<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='m-6'>
						<InspectionTemplateForm title={title} />
					</div>
				</div>
			</div>
		</div>
	);
}

// Apply _app.tsx layout
CreateEditInspectionTemplatePage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
