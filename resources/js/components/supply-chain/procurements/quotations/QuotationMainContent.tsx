import { Button } from '@/components/ui';
import React, { useEffect, useState } from 'react';
import { PlusIcon, XIcon } from 'lucide-react';
import { QuotationListTable } from '@/components/supply-chain/procurements/quotations/QuotationListTable';
import { CreateEditQuotationForm } from '@/components/supply-chain/procurements/quotations/CreateEditQuotationForm';
import axios from 'axios';

export function QuotationMainContent() {
	const [openQuoteDialog, setOpenQuoteDialog] = useState(false);
	const [selectedQuote, setSelectedQuote] = useState<string | null>(null);
	const [showForm, setShowForm] = useState(false);
	const [isViewMode, setViewMode] = useState(false);

	const getQuotations = async () => {
		try {
			const { data } = await axios.get(route('quotations.show'));
		} catch (error) {
			console.error('Error fetching quotations:', error);
		}
	};

	useEffect(() => {
		getQuotations();
	}, []);

	return (
		<div className={'mt-4'}>
			<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5'>
				<div className='bg-gray-100 p-3'>
					<div className='mb-4 flex items-start justify-between'>
						<div className='ml-1'>
							<div className='text-base font-bold'>Collect Quotations from Vendor</div>
							<div className='mt-1 text-sm font-medium text-gray-500'>
								Collect quotations from vendors for the requested items.
							</div>
						</div>

						<div className='my-auto'>
							{!showForm ? (
								// <Button variant={'default'} size={'sm'} onClick={() => setShowForm(true)}>
								// 	<PlusIcon className='h-4 w-4' />
								// 	Add Quotation
								// </Button>
								<></>
							) : (
								<Button variant={'default'} size={'sm'} onClick={() => setShowForm(false)}>
									<XIcon className='h-4 w-4' />
									Cancel
								</Button>
							)}
						</div>
					</div>

					{!showForm && (
						<QuotationListTable
							onSelectQuote={id => {
								setSelectedQuote(id);
								setOpenQuoteDialog(true);
							}}
							setShowForm={setShowForm}
							setViewMode={setViewMode}
						/>
					)}

					{showForm && <CreateEditQuotationForm selectedQuote={selectedQuote} isViewMode={isViewMode} />}
				</div>
			</div>
		</div>
	);
}
