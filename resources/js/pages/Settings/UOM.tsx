import _app from '@/pages/_app';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import React from 'react';
import UOMMain from '@/components/settings/uom/UOMMain';

export default function UOM() {
	return (
		<div className='mx-auto max-w-2xl space-y-6 py-8 sm:px-6 lg:px-8'>
			<UOMMain />
		</div>
	);
}

// Apply _app.tsx layout
UOM.layout = (page: React.ReactNode) => <_app>{page}</_app>;
