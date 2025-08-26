import React, { useState } from 'react';
import FinalizeQuotationListTable
	from '@/components/supply-chain/procurements/finalize-quote/FinalizeQuotationListTable';
import AnalyzeQuotation from '@/components/supply-chain/procurements/finalize-quote/AnalyzeQuotation';

export function FinalizeQuoteMainContent() {

	return (
		<div className={'mt-4 rounded-lg border bg-gray-100 p-4'}>
			<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5'>
				<div className='bg-white px-6 pb-6 pt-4'>
					<div className='mb-4 flex items-start justify-between'>
						<div className='ml-1'>
							<div className='text-base font-bold'>Compare Quotations</div>
							<div className='mt-1 text-sm font-medium text-gray-500'>
								Compare the quotations received from vendors and finalize the best one.
							</div>
						</div>
					</div>

					<FinalizeQuotationListTable />
				</div>
			</div>

			<div className='mx-auto mt-3 grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5'>
				<div className='bg-white px-6 pb-6 pt-4'>
					<div className='mb-4 flex items-start justify-between'>
						<div className='ml-1'>
							<div className='text-base font-bold'>Analysis</div>
							<div className='mt-1 text-sm font-medium text-gray-500'>
								Analyze the quotations to make an informed decision on the best vendor.
							</div>
						</div>
					</div>

					<AnalyzeQuotation />
				</div>
			</div>
		</div>
	);
}
