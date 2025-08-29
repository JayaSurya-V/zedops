import _app from '@/pages/_app';
import React, { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import BackButton from '@/components/A_shared/BackButton';
import { Button } from '@/components/ui';
import { PencilSquareIcon } from '@heroicons/react/24/solid';
import { RFQDetailsMainContent } from '@/components/supply-chain/procurements/rfq-details/RFQDetailsMainContent';
import { QuotationMainContent } from '@/components/supply-chain/procurements/quotations/QuotationMainContent';
import { RFQDetailsCard } from '@/components/supply-chain/procurements/rfq-details/RFQDetailsCard';
import { FinalizeQuoteMainContent } from '@/components/supply-chain/procurements/finalize-quote/FinalizeQuoteMainContent';
import { PurchaseRequestInterface } from '@/interface/request/purchase-request.interface';
import axios from 'axios';
import { RFQInterface } from '@/interface/procurement/rfq.interface';

export default function RFQDetailsPage() {
	const currentUrl = window.location.href;
	// const requestID = currentUrl.split('/').pop();
	const queryParams = new URLSearchParams(window.location.search);
	const requestID = queryParams.get('request_id') || null;
	const rfqID = queryParams.get('rfq_id') || null;
	const [request, setRequest] = useState<PurchaseRequestInterface | null>(null);
	const [rfqData, setRfqData] = useState<RFQInterface | null>(null);

	const getRequestById = async () => {
		try {
			const { data } = await axios.get(route('purchase-requests.show', { id: requestID }));
			setRequest(data?.data ?? null);
		} catch (error) {
			console.error('Error fetching purchase request:', error);
		}
	};

	const getRFQById = async () => {
		try {
			const { data } = await axios.get(route('rfqs.show', { id: rfqID }));
			setRfqData(data ?? null);
		} catch (error) {
			console.error('Error fetching rfq detail:', error);
		}
	};

	useEffect(() => {
		getRequestById();
		getRFQById();
	}, []);

	return (
		<>
			<Head title='View and Send RFQ' />
			<div className='mx-auto flex-1 space-y-4 p-8 px-16 pt-6 sm:px-16 lg:px-8'>
				<div className='mb-6 flex items-center'>
					<BackButton label='' to='/supply-chain/procurements' />
					<div className='ml-4'>
						<h2 className='text-3xl font-bold'>RFQ Details: {rfqID}</h2>
						<p className='text-muted-foreground'>
							Here, you can view and manage the RFQ details, edit the RFQ, send it to vendors, collect
							quotations and finalize quotations.
						</p>
					</div>
					<div className='ml-auto space-x-2'></div>
				</div>

				<div className='grid grid-cols-7 gap-4'>
					<Card className='col-span-7'>
						<CardContent className={'mt-4'}>
							<div className='flex w-full flex-col gap-4'>
								<Tabs defaultValue='rfq-details' className='w-full'>
									<div className='mb-2 flex items-center justify-between'>
										<TabsList className='flex w-1/3'>
											<TabsTrigger
												value='rfq-details'
												className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
											>
												RFQ Details
											</TabsTrigger>
											<TabsTrigger
												value='quotations'
												className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
											>
												Quotations
											</TabsTrigger>
											<TabsTrigger
												value='compare'
												className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
											>
												Finalize Quotations
											</TabsTrigger>
										</TabsList>

										<div className='flex gap-2'>
											<Button
												variant='default'
												onClick={() =>
													router.visit(`/supply-chain/procurements/edit-rfq?rfq_id=${rfqID}`)
												}
											>
												<PencilSquareIcon className='mr-1 h-4 w-4' />
												Edit RFQ
											</Button>
										</div>
									</div>

									<RFQDetailsCard request={request} rfqData={rfqData} />

									<TabsContent value='rfq-details' className='w-full'>
										<RFQDetailsMainContent rfqData={rfqData} />
									</TabsContent>
									<TabsContent value='quotations' className='w-full'>
										<QuotationMainContent />
									</TabsContent>
									<TabsContent value='compare' className='w-full'>
										<FinalizeQuoteMainContent />
									</TabsContent>
								</Tabs>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</>
	);
}

RFQDetailsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
