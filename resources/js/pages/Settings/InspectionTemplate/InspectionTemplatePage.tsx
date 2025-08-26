import _app from '@/pages/_app';
import React from 'react';
import InspectionTemplateMain from '@/components/settings/InspectionTemplate/InspectionTemplateMain';

export default function InspectionTemplatePage() {
	return (
		<div className='mx-auto max-w-8xl space-y-6 py-8 sm:px-6 lg:px-8'>
			<InspectionTemplateMain />
		</div>
	);
}

// Apply _app.tsx layout
InspectionTemplatePage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
