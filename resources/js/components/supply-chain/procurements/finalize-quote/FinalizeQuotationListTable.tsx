import React, { useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui';
import axios from 'axios';

interface Item {
	id: number;
	name: string;
}

interface Vendor {
	id: number;
	name: string;
}

interface VendorQuote {
	vendorId: number;
	itemId: number;
	price: string;
	deliveryTerms: string;
	paymentTerms: string;
}

interface Props {
	vendors: Vendor[];
	items: Item[];
	vendorQuotes: VendorQuote[];
}

const vendors = [
	{
		id: 1,
		name: 'BuildWell Supplies',
		email: 'buildwell.supplies@gmail.com',
		phone: '+1 987 6543210',
		address: '123 Main St, City, State',
	},
	{
		id: 2,
		name: 'Prakash Hardware',
		email: 'prakash.hardware@gmail.com',
		phone: '+1 123 4567890',
		address: '456 Elm St, City, State',
	},
];

const items = [
	{ id: 1, name: 'Cement 43 Grade' },
	{ id: 2, name: 'TMT Bar 12mm' },
	{ id: 3, name: 'TMT Bar 12mm' },
];

const vendorQuotes = [
	{
		vendorId: 1,
		itemId: 1,
		price: '5,200',
		unitPrice: 5200,
		uom: 'ton',
		requested_quantity: 2,
		available_quantity: 2,
		totalPrice: 10400,
		deliveryTerms: '5 days',
		paymentTerms: '50% Advance',
		availability: 'available',
		currency: 'INR',
	},
	{
		vendorId: 1,
		itemId: 2,
		price: '62',
		unitPrice: 62,
		uom: 'kg',
		requested_quantity: 100,
		available_quantity: 100,
		totalPrice: 6200,
		deliveryTerms: '4 days',
		paymentTerms: 'Net 15',
		availability: 'partially available',
		currency: 'INR',
	},
	{
		vendorId: 1,
		itemId: 3,
		price: '62',
		unitPrice: 62,
		uom: 'kg',
		requested_quantity: 80,
		available_quantity: 80,
		totalPrice: 4960,
		deliveryTerms: '4 days',
		paymentTerms: 'Net 15',
		availability: 'available',
		currency: 'INR',
	},
	{
		vendorId: 2,
		itemId: 1,
		price: '5,300',
		unitPrice: 5300,
		uom: 'ton',
		requested_quantity: 1,
		available_quantity: 1,
		totalPrice: 5300,
		deliveryTerms: '6 days',
		paymentTerms: 'Net 30',
		availability: 'unavailable',
		currency: 'INR',
	},
	{
		vendorId: 2,
		itemId: 2,
		price: '60',
		unitPrice: 60,
		uom: 'kg',
		requested_quantity: 120,
		available_quantity: 120,
		totalPrice: 7200,
		deliveryTerms: '3 days',
		paymentTerms: '50% Advance',
		availability: 'available',
		currency: 'INR',
	},
	{
		vendorId: 2,
		itemId: 3,
		price: '60',
		unitPrice: 60,
		uom: 'kg',
		requested_quantity: 70,
		available_quantity: 70,
		totalPrice: 4200,
		deliveryTerms: '3 days',
		paymentTerms: '50% Advance',
		availability: 'partially available',
		currency: 'INR',
	},
];

const FinalizeQuotationListTable = () => {
	const getQuote = (vendorId: number, itemId: number) =>
		vendorQuotes.find(q => q.vendorId === vendorId && q.itemId === itemId);
	const queryParams = new URLSearchParams(window.location.search);
	const rfqID = queryParams.get('rfq_id') || null;

	const getCompareQuotations = async () => {
		try {
			const { data } = await axios.get(route('quotations.compare', { id: rfqID }));
			// setRfqData(data?.data ?? null);
		} catch (error) {
			console.error('Error fetching rfq detail:', error);
		}
	};

	useEffect(() => {
		getCompareQuotations();
	}, []);

	return (
		<div className='overflow-hidden rounded-lg border bg-white'>
			<Table className='overflow-hidden rounded-lg'>
				<TableHeader className='bg-gray-100'>
					<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
						<TableHead className='w-96 border-r border-gray-200 py-4 pl-6 font-semibold text-gray-700'>
							Vendor / Item
						</TableHead>
						{items.map(item => (
							<TableHead
								className='border-r border-gray-200 py-4 pl-8 font-bold text-gray-900'
								key={item.id}
							>
								{item.name}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody className='divide-y divide-gray-200'>
					{vendors.map(vendor => (
						<TableRow key={vendor.id} className='divide-cell'>
							<TableCell className='w-96 space-y-1 border-r border-gray-200 pl-6 font-medium text-gray-900'>
								<div className='text-base font-semibold'>{vendor.name}</div>
								<div className='text-sm text-gray-500'>{vendor.email}</div>
								<div className='text-sm text-gray-500'>{vendor.phone}</div>
								<div className='text-sm text-gray-500'>{vendor.address}</div>
								<div className='w-full space-y-2 pt-8'>
									<Label htmlFor='item' className='ml-1 text-sm font-medium'>
										Finalize Quotation
									</Label>
									<Select>
										<SelectTrigger id='item' className='w-full'>
											<SelectValue placeholder='Choose an item...' />
										</SelectTrigger>
										<SelectContent>
											{/*{items.map((item) => (
												<SelectItem key={item.id} value={item.id.toString()}>
													{item.name}
												</SelectItem>
											))}*/}
											<SelectItem key={'approve'} value={'Approve'}>
												Approve
											</SelectItem>
											<SelectItem key={'reject'} value={'Reject'}>
												Reject
											</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className='ml-auto w-full space-y-2 pt-3'>
									<Button variant='default' size='sm' className='ml-auto'>
										Confirm
									</Button>
								</div>
							</TableCell>
							{items.map(item => {
								const quote = getQuote(vendor.id, item.id);
								return (
									<TableCell
										className='border-r border-gray-200 pl-8 font-medium text-gray-900'
										key={item.id}
									>
										{quote ? (
											<div className='space-y-2'>
												<div className='space-y-1.5 px-1 py-2'>
													<dt className='text-xs font-semibold text-gray-500'>Quantity</dt>
													<dd className='mt-1.5 text-sm capitalize text-gray-700'>
														{quote.available_quantity} / {quote.requested_quantity}{' '}
														{quote.uom}&nbsp;
														{quote.availability === 'available' && (
															<span className='font-bold text-emerald-600'>
																({quote.availability})
															</span>
														)}
														{quote.availability === 'partially available' && (
															<span className='font-bold text-yellow-600'>
																({quote.availability})
															</span>
														)}
														{quote.availability === 'unavailable' && (
															<span className='font-bold text-red-600'>
																({quote.availability})
															</span>
														)}
													</dd>
												</div>

												<div className='space-y-1.5 px-1 py-2'>
													<dt className='text-xs font-semibold text-gray-500'>Unit Price</dt>
													<dd className='mt-1.5 text-sm capitalize text-gray-700'>
														{quote.currency} {quote.price} / {quote.uom}
													</dd>
												</div>

												<div className='space-y-1.5 px-1 py-2'>
													<dt className='text-xs font-semibold text-gray-500'>Total Price</dt>
													<dd className='mt-1.5 text-sm text-gray-700'>
														{quote.price} x {quote.available_quantity} {quote.uom} ={' '}
														<b>
															{quote.currency} {quote.totalPrice}
														</b>
													</dd>
												</div>

												<div className='space-y-1.5 px-1 py-2'>
													<dt className='text-xs font-semibold text-gray-500'>
														Delivery Terms
													</dt>
													<dd className='mt-1.5 text-sm text-gray-700'>
														{quote.deliveryTerms}
													</dd>
												</div>

												<div className='space-y-1.5 px-1 py-2'>
													<dt className='text-xs font-semibold text-gray-500'>
														Payment Terms
													</dt>
													<dd className='mt-1.5 text-sm text-gray-700'>
														{quote.paymentTerms}
													</dd>
												</div>
											</div>
										) : (
											<span className='text-muted-foreground'>—</span>
										)}
									</TableCell>
								);
							})}
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
};

export default FinalizeQuotationListTable;
