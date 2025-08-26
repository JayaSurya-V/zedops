import _app from '@/pages/_app';
import React from 'react';
import SurveyTemplateMain from '@/components/settings/SurveyTemplate/SurveyTemplateMain';

export default function SurveyTemplatePage() {
	return (
		<div className='mx-auto max-w-7xl space-y-6 py-8 sm:px-6 lg:px-8'>
			<SurveyTemplateMain />
		</div>
	);
}

// Apply _app.tsx layout
SurveyTemplatePage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
