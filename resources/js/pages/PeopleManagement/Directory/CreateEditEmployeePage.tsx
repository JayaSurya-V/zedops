import _app from '@/pages/_app';
import React, { Suspense } from 'react';
import CreateEditEmployeeForm from '@/components/A_people-management/directory/form/CreateEditEmployeeForm';

export default function CreateEditEmployeePage() {
	const currentPath = window.location.pathname;
	const pathSegments = currentPath.split('/').filter(segment => segment !== '');
	const [secondLastSegment] = pathSegments.slice(-2);

	return (
		<>
			<Suspense fallback={<div>Loading...</div>}>
				<div className='px-4'>
					<div className='flex sm:ml-16 sm:mt-0 sm:flex-none'>
						{/* If type is employee & company_id is empty string / null, consider it's for own org. employee */}
						{/* If type is contractors & company_id is there, consider it's for particular contractor's employee */}
						{/* If type is vendors & company_id is there, consider it's for particular vendor's employee */}
						<CreateEditEmployeeForm type={secondLastSegment} company_id={''} />
					</div>
				</div>
			</Suspense>
		</>
	);
}

CreateEditEmployeePage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
