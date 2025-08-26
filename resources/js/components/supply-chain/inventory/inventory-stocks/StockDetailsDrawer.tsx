import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SquareArrowUpRightIcon } from 'lucide-react';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/solid';

const stats = [
	{ name: 'Item Code', value: 'PC1000' },
	{ name: 'Item Name', value: 'Portland Cement' },
	{ name: 'Brand', value: 'UltraTech' },
	{ name: 'Model', value: 'UT10509' },
	{ name: 'Current Stock', value: '800 Kg' },
	{ name: 'Total In', value: '1100 Kg' },
	{ name: 'Total Out', value: '300 Kg' },
	{ name: 'Transactions', value: '05' },
];

const TRANSACTIONS = [
	{
		id: 1,
		date: '12 July 2025',
		time: '11:30 AM',
		transactionType: 'Delivery Note',
		transactionID: 'DN-101010',
		logStatus: 'IN',
		quantity: '+1000 kg',
		balanceAfter: '1000 kg',
		location: 'Site A Warehouse',
		supplierPerson: 'Steel Solutions Inc.',
		status: 'Completed',
	},
	{
		id: 2,
		date: '11 July 2025',
		time: '11:30 AM',
		transactionType: 'Material Issue',
		transactionID: 'MI-101010',
		logStatus: 'OUT',
		quantity: '-200 kg',
		balanceAfter: '800 kg',
		location: 'Main Warehouse',
		supplierPerson: 'ABC Contractors',
		status: 'Completed',
	},
	{
		id: 3,
		date: '11 July 2025',
		time: '11:30 AM',
		transactionType: 'Material Return',
		transactionID: 'MR-101010',
		logStatus: 'IN',
		quantity: '+50 kg',
		balanceAfter: '850 kg',
		location: 'Main Warehouse',
		supplierPerson: 'ABC Contractors',
		status: 'Completed',
	},
];

const PRICE_HISTORY = [
	{
		id: 1,
		date: '11 July 2025',
		time: '11:30 AM',
		supplier: 'Ramco Cements',
		unitPrice: 'INR 200',
		quantity: '250 Kgs',
		totalPrice: 'INR 50,000',
	},
	{
		id: 2,
		date: '10 Aug 2024',
		time: '11:30 AM',
		supplier: 'Ramco Cements',
		unitPrice: 'INR 170',
		quantity: '150 Kgs',
		totalPrice: 'INR 25,500',
	},
	{
		id: 3,
		date: '10 Aug 2024',
		time: '11:30 AM',
		supplier: 'Ashoka Cements',
		unitPrice: 'INR 160',
		quantity: '150 Kgs',
		totalPrice: 'INR 25,500',
	},
];

export function StockDetailsDrawer() {
	return (
		<div className={'px-3'}>
			<div className={'mt-4 rounded-lg border bg-white p-4'}>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-1'>
						<div className='text-base font-bold'>Stock Details</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>Stock stats and details</div>
					</div>
				</div>

				<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5'>
					<div className='bg-white'>
						<dl className='mx-auto grid grid-cols-1 gap-px bg-gray-900/5 sm:grid-cols-2 lg:grid-cols-4'>
							{stats.map(stat => (
								<div
									key={stat.name}
									className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-2'
								>
									<dt className='text-sm/6 font-medium text-gray-500'>{stat.name}</dt>
									<dd className='my-1 w-full flex-none text-base font-medium text-gray-900'>
										{stat.value}
									</dd>
								</div>
							))}
						</dl>
					</div>
				</div>

				<div className='mt-5'>
					<Tabs defaultValue='stock' className='w-full'>
						<TabsList className='flex w-1/3'>
							<TabsTrigger
								value='stock'
								className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
							>
								Transaction History
							</TabsTrigger>
							<TabsTrigger
								value='warehouse'
								className='flex-1 rounded text-sm font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow'
							>
								Price History
							</TabsTrigger>
						</TabsList>

						<TabsContent value='stock' className='w-full'>
							<div className='mt-2 overflow-hidden rounded-lg border'>
								<Table className='rounded-lg'>
									<TableHeader className='bg-gray-100'>
										<TableRow className='text-xs/6 font-bold uppercase'>
											<TableHead className='pl-4 text-gray-700'>Date & Tme</TableHead>
											<TableHead className='pl-4 text-gray-700'>Transaction</TableHead>
											<TableHead className='pl-4 text-gray-700'>Quantity</TableHead>
											<TableHead className='pl-4 text-gray-700'>Balance After</TableHead>
											<TableHead className='pl-4 text-gray-700'>Location</TableHead>
											<TableHead className='pl-4 text-gray-700'>Person / Entity</TableHead>
											<TableHead className='pl-4 text-gray-700'>Status</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{TRANSACTIONS.map(transaction => (
											<TableRow key={transaction.id}>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{transaction.date} - {transaction.time}
												</TableCell>
												<TableCell className='flex cursor-pointer pl-4 font-medium text-gray-900 underline'>
													{transaction.transactionType} ({transaction.transactionID})
													<ArrowTopRightOnSquareIcon className={'my-auto ml-2 h-4 w-4'} />
												</TableCell>
												<TableCell className='pl-4 font-semibold text-gray-900'>
													<span
														className={`${transaction.logStatus === 'IN' ? 'text-accent' : 'text-destructive'}`}
													>
														{transaction.quantity}
													</span>
												</TableCell>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{transaction.balanceAfter}
												</TableCell>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{transaction.location}
												</TableCell>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{transaction.supplierPerson}
												</TableCell>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{transaction.status}
												</TableCell>
											</TableRow>
										))}
										{TRANSACTIONS.length === 0 && (
											<TableRow>
												<TableCell
													colSpan={11}
													className='py-6 text-center text-muted-foreground'
												>
													No materials found.
												</TableCell>
											</TableRow>
										)}
									</TableBody>
								</Table>
							</div>
						</TabsContent>
						<TabsContent value='warehouse' className='w-full'>
							<div className='mt-2 overflow-hidden rounded-lg border'>
								<Table className='rounded-lg'>
									<TableHeader className='bg-gray-100'>
										<TableRow className='text-xs/6 font-bold uppercase'>
											<TableHead className='pl-4 text-gray-700'>Date & Time</TableHead>
											<TableHead className='pl-4 text-gray-700'>Supplier</TableHead>
											<TableHead className='pl-4 text-gray-700'>Unit Price</TableHead>
											<TableHead className='pl-4 text-gray-700'>Quantity</TableHead>
											<TableHead className='pl-4 text-gray-700'>Total Price</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{PRICE_HISTORY.map(price => (
											<TableRow key={price.id}>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{price.date} - {price.time}
												</TableCell>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{price.supplier}
												</TableCell>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{price.unitPrice}
												</TableCell>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{price.quantity}
												</TableCell>
												<TableCell className='pl-4 font-medium text-gray-900'>
													{price.totalPrice}
												</TableCell>
											</TableRow>
										))}
										{PRICE_HISTORY.length === 0 && (
											<TableRow>
												<TableCell
													colSpan={11}
													className='py-6 text-center text-muted-foreground'
												>
													No materials found.
												</TableCell>
											</TableRow>
										)}
									</TableBody>
								</Table>
							</div>
						</TabsContent>
					</Tabs>
				</div>
			</div>
		</div>
	);
}
