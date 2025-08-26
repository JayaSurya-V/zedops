import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { FilterCombobox } from '@/components/material-master/drawer/FilterCombobox';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Command, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle } from 'lucide-react';

const ITEMS = [
	{ id: 1, code: 'PC1001', name: 'Portland Cement', brand: 'Ultratech', model: 'OPC 43', uom: 'Bags' },
	{ id: 2, code: 'TMT2002', name: 'TMT Bar 16mm', brand: 'Tata', model: 'TMT 500D', uom: 'Nos' },
	{ id: 3, code: 'EC3003', name: 'Electrical Cable', brand: 'Havells', model: '3C 1.5mm', uom: 'Rolls' },
];

const RECEIPT_TYPES = [
	{ label: 'Through PO', value: 'po' },
	{ label: 'Direct Transfer from Other Projects', value: 'transfer' },
	{ label: 'Receipt from Client Supply Materials', value: 'client' },
	{ label: 'Through Petty Cash', value: 'cash' },
];

const PROJECTS = ['Project A', 'Project B', 'Project C'];
const WAREHOUSES = ['Main Warehouse', 'Site A', 'Secondary'];
const SUPPLIERS = ['JS Traders', 'BuildWell Ltd.', 'Concrete World'];
const PO_NUMBERS = ['PO-001', 'PO-002', 'PO-003'];

export default function CreateEditGoodReceiptForm() {
	const [project, setProject] = useState('');
	const [otherProject, setOtherProject] = useState('');
	const [warehouse, setWarehouse] = useState('');
	const [receiptType, setReceiptType] = useState('');
	const [supplier, setSupplier] = useState('');
	const [poNumber, setPoNumber] = useState('');
	const [receiptRemarks, setReceiptRemarks] = useState('');
	const [supplierLocation, setSupplierLocation] = useState('');
	const [receiptLocation, setReceiptLocation] = useState('');

	const [items, setItems] = useState(
		ITEMS.map(item => ({
			...item,
			availability: '',
			quantity: '',
			rejectedQuantity: '',
			unitPrice: '',
			currency: '',
			total: '',
		}))
	);

	const inputStyle =
		'h-10 w-full rounded-md bg-transparent border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0';

	const updateItem = (
		index: number,
		field: 'availability' | 'quantity' | 'rejectedQuantity' | 'unitPrice' | 'currency',
		value: string
	) => {
		const newItems = [...items];
		newItems[index][field] = value;

		const quantity = parseFloat(newItems[index].quantity);
		const unitPrice = parseFloat(newItems[index].unitPrice);
		if (!isNaN(quantity) && !isNaN(unitPrice)) {
			newItems[index].total = (quantity * unitPrice).toFixed(2);
		} else {
			newItems[index].total = '';
		}

		setItems(newItems);
	};

	return (
		<div className='mt-4 space-y-4 px-4'>
			<div className='rounded-lg border bg-white p-6'>
				{/*<div className='text-base font-bold'>Create Goods Receipt Note</div>*/}

				<div className='grid grid-cols-12 gap-8'>
					{/* Project */}
					<div className='col-span-4'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Select Project</label>
						<Popover>
							<PopoverTrigger asChild>
								<Button variant='outline' className='w-full justify-start'>
									{project || 'Select project'}
								</Button>
							</PopoverTrigger>
							<PopoverContent className='w-full p-0'>
								<Command>
									<CommandInput placeholder='Search project...' />
									<CommandList>
										{PROJECTS.map(p => (
											<CommandItem key={p} onSelect={() => setProject(p)}>
												{p}
											</CommandItem>
										))}
									</CommandList>
								</Command>
							</PopoverContent>
						</Popover>
					</div>

					{/* Warehouse */}
					<div className='col-span-4'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Select Warehouse</label>
						<Popover>
							<PopoverTrigger asChild>
								<Button variant='outline' className='w-full justify-start'>
									{warehouse || 'Select warehouse'}
								</Button>
							</PopoverTrigger>
							<PopoverContent className='w-full p-0'>
								<Command>
									<CommandInput placeholder='Search warehouse...' />
									<CommandList>
										{WAREHOUSES.map(w => (
											<CommandItem key={w} onSelect={() => setWarehouse(w)}>
												{w}
											</CommandItem>
										))}
									</CommandList>
								</Command>
							</PopoverContent>
						</Popover>
					</div>

					{/* Receipt Type */}
					<div className='col-span-4'>
						<FilterCombobox
							label='Select Receipt Type'
							options={RECEIPT_TYPES}
							value={receiptType}
							onChange={setReceiptType}
						/>
					</div>


					{/* PO Number if "Through PO" */}
					{receiptType === 'po' && (
						<div className='col-span-4'>
							<label className='mb-1 ml-1 block text-xs font-semibold'>Select PO Number</label>
							<Popover>
								<PopoverTrigger asChild>
									<Button variant='outline' className='w-full justify-start'>
										{poNumber || 'Select PO'}
									</Button>
								</PopoverTrigger>
								<PopoverContent className='w-full p-0'>
									<Command>
										<CommandInput placeholder='Search PO...' />
										<CommandList>
											{PO_NUMBERS.map(po => (
												<CommandItem key={po} onSelect={() => setPoNumber(po)}>
													{po}
												</CommandItem>
											))}
										</CommandList>
									</Command>
								</PopoverContent>
							</Popover>
						</div>
					)}

					{receiptType === 'cash' && (
						<div className='col-span-4'>
							<label className='mb-1 ml-1 block text-xs font-semibold'>Enter Employee Name</label>
							<Input value={''} placeholder={''} />
						</div>
					)}

					{receiptType === 'transfer' && (
						<div className='col-span-4'>
							<label className='mb-1 ml-1 block text-xs font-semibold'>Select Other Project</label>
							<Popover>
								<PopoverTrigger asChild>
									<Button variant='outline' className='w-full justify-start'>
										{otherProject || 'Select project'}
									</Button>
								</PopoverTrigger>
								<PopoverContent className='w-full p-0'>
									<Command>
										<CommandInput placeholder='Search project...' />
										<CommandList>
											{PROJECTS.map(p => (
												<CommandItem key={p} onSelect={() => setOtherProject(p)}>
													{p}
												</CommandItem>
											))}
										</CommandList>
									</Command>
								</PopoverContent>
							</Popover>
						</div>
					)}

					{/* Supplier Location */}
					{receiptType === 'po' && (
					<div className='col-span-4'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Supplier Location</label>
						<Input
							value={supplierLocation}
							onChange={e => setSupplierLocation(e.target.value)}
							placeholder='Enter location'
						/>
					</div>
					)}

					{/* Receipt Location */}
					<div className='col-span-4'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Receipt Location</label>
						<Input
							value={receiptLocation}
							onChange={e => setReceiptLocation(e.target.value)}
							placeholder='Enter location'
						/>
					</div>

					{/* Remarks */}
					<div className='col-span-12'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Receipt Remarks</label>
						<Textarea
							value={receiptRemarks}
							onChange={e => setReceiptRemarks(e.target.value)}
							placeholder='Remarks...'
							className='w-full'
						/>
					</div>

					<div className='col-span-4'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Upload Attachment</label>
						<Input type={'file'} value={''} placeholder={''} />
					</div>
				</div>
			</div>

			<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
				<Table>
					<TableHeader className='bg-white'>
						<TableRow className='text-xs/6 font-bold uppercase'>
							<TableHead className='w-20 py-6 pl-4 font-semibold text-gray-700'>Item Code</TableHead>
							<TableHead className='w-44 pl-4 font-semibold text-gray-700'>Item Name</TableHead>
							<TableHead className='w-44 pl-4 font-semibold text-gray-700'>Brand & Model</TableHead>
							<TableHead className='w-24 pl-4 font-semibold text-gray-700'>Receipt Qty</TableHead>
							<TableHead className='w-24 pl-6 font-semibold text-gray-700'>Accepted Qty</TableHead>
							<TableHead className='w-36 pl-6 font-semibold text-gray-700'>Rejected Qty</TableHead>
							<TableHead className='w-20 pl-4 font-semibold text-gray-700'>UOM</TableHead>
							<TableHead className='w-28 pl-6 font-semibold text-gray-700'>Unit Price</TableHead>
							<TableHead className='w-36 pl-4 font-semibold text-gray-700'>Total Amount</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{items.map((item, index) => (
							<TableRow key={item.id}>
								<TableCell className='w-20 pl-4 font-medium text-gray-500'>{item.code}</TableCell>
								<TableCell className='w-44 pl-4 font-medium text-gray-500'>{item.name}</TableCell>
								<TableCell className='w-44 pl-4 font-medium text-gray-500'>
									{item.brand}, {item.model}
								</TableCell>
								<TableCell className='w-24 pl-4 font-medium text-gray-500'>100</TableCell>
								<TableCell className='w-24 pl-4 font-medium text-gray-900'>
									<input
										type='number'
										placeholder='10'
										value={item.quantity}
										onChange={e => updateItem(index, 'quantity', e.target.value)}
										className={`${inputStyle} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
									/>
								</TableCell>
								<TableCell className='w-24 pl-4 font-medium text-gray-900'>
									<input
										type='number'
										placeholder='10'
										value={item.rejectedQuantity}
										onChange={e => updateItem(index, 'rejectedQuantity', e.target.value)}
										className={`${inputStyle} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
									/>
								</TableCell>
								<TableCell className='w-20 pl-4 font-medium text-gray-500'>{item.uom}</TableCell>
								<TableCell className='w-28 pl-4 font-medium text-gray-900'>
									<input
										type='number'
										placeholder='20'
										value={item.unitPrice}
										onChange={e => updateItem(index, 'unitPrice', e.target.value)}
										className={`${inputStyle} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
									/>
								</TableCell>
								<TableCell className='w-36 pl-4 font-medium text-gray-500'>{item.total}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<div className='ml-auto flex'>
				<Button variant={'default'} className={'ml-auto'}>
					<CheckCircle />
					Confirm
				</Button>
			</div>
		</div>
	);
}
