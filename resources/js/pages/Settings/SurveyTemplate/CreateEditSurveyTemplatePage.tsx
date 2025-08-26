import _app from '@/pages/_app';
import React from 'react';
import SurveyTemplateMain from '@/components/settings/SurveyTemplate/SurveyTemplateMain';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import SurveyForms from '@/pages/DynamicForms/SurveyForms';
import { usePage } from '@inertiajs/react';

export default function CreateEditSurveyTemplatePage({ survey_module }: { survey_module: any }) {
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
		<div className='mx-auto max-w-7xl space-y-6 py-8 sm:px-6 lg:px-8'>
			<div className='px-3'>
				<div className='mb-6 ml-1'>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem>
								<BreadcrumbLink href='/settings'>Settings</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbLink href='/settings/survey-template'>Survey Template</BreadcrumbLink>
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
						<div className='mb-4 flex items-center justify-between'>
							<h2 className='text-lg font-semibold capitalize'>{title} Survey Template</h2>
							<span className='text-sm text-gray-500'>Last updated: {getLastUpdatedDate(survey_module)}</span>
						</div>
						<SurveyForms moduleName='daily_log_survey_form' />
					</div>
				</div>
			</div>
		</div>
	);
}

// Apply _app.tsx layout
CreateEditSurveyTemplatePage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
