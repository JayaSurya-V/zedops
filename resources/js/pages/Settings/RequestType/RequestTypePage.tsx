import _app from '@/pages/_app';
import React from 'react';
import RequestTypeMain from '@/components/settings/RequestType/RequestTypeMain';

export default function RequestTypePage() {
	return (
		<div className='mx-auto max-w-8xl space-y-6 py-8 sm:px-6 lg:px-8'>
			<RequestTypeMain />
		</div>
	);
}

// Apply _app.tsx layout
RequestTypePage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
