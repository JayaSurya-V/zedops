import _app from '@/pages/_app';
import React from 'react';
import { Head, router } from '@inertiajs/react';
import BackButton from '@/components/A_shared/BackButton';
import { StockAvailabilityForm } from '@/components/requests/material-request/StockAvailabilityForm';

export default function CheckStockAvailabilityPage() {
	return (
		<>
			<Head title='Stock Availablity' />
			<div className='m-4 flex-1 space-y-4 rounded-lg border bg-white p-8 px-16 pt-6 sm:px-16 lg:px-8'>
				<div className='mb-6 flex items-center'>
					<BackButton label='' to='/material-request' />
					<div className='ml-4'>
						<h2 className='text-xl font-bold'>
							Check Stock Availability & Send to Purchase
						</h2>
						<p className='text-gray-500'>
							Check for stock availability of materials before sending the request to purchase.
						</p>
					</div>
					<div className='ml-auto space-x-2'>
					</div>
				</div>

				<StockAvailabilityForm />
			</div>
		</>
	);
}

CheckStockAvailabilityPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
