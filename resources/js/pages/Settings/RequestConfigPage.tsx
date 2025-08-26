import _app from '@/pages/_app';
import React from 'react';
import RequestConfigMain from '@/components/settings/request-config/RequestConfigMain';

export default function RequestConfigPage() {
	return (
		<div className='mx-auto max-w-full space-y-6 py-8 sm:px-6 lg:px-8'>
			<RequestConfigMain />
		</div>
	);
}

RequestConfigPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
