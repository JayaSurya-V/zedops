import React from 'react';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import RequestConfigForm from '@/components/settings/request-config/RequestConfigForm';

export default function RequestConfigMain() {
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
							<span className='font-medium text-gray-800'>Request Config</span>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</div>

			<div className='grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3'>
				<RequestConfigForm
					requestType='material_request'
					title='Configure Material Request ID'
					description='Here you can configure the settings for Material Request IDs.'
				/>

				<RequestConfigForm
					requestType='purchase_request'
					title='Configure Purchase Request ID'
					description='Here you can configure the settings for Purchase Request IDs.'
				/>

				<RequestConfigForm
					requestType='transfer_request'
					title='Configure Transfer Request ID'
					description='Here you can configure the settings for Transfer Request IDs.'
				/>
			</div>
		</div>
	);
}
