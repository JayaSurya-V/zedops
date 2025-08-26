import React, { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Command, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronDown, SaveIcon, XIcon } from 'lucide-react';

const VENDORS = [
	{ id: 1, name: 'Ramco Cement' },
	{ id: 2, name: 'Asian Paints' },
	{ id: 3, name: 'Finolex Cables' },
];

const ITEMS = [
	{ id: 1, code: 'PC1001', name: 'Portland Cement', brand: 'Ultratech', model: 'OPC 43', uom: 'Bags' },
	{ id: 2, code: 'TMT2002', name: 'TMT Bar 16mm', brand: 'Tata', model: 'TMT 500D', uom: 'Nos' },
	{ id: 3, code: 'EC3003', name: 'Electrical Cable', brand: 'Havells', model: '3C 1.5mm', uom: 'Rolls' },
];

export const CreateEditQuotationForm: React.FC = () => {
	const [selectedVendor, setSelectedVendor] = useState<string>('');
	const [validUntil, setValidUntil] = useState<string>('');
	const [inclusiveNotes, setInclusiveNotes] = useState('');
	const [exclusiveNotes, setExclusiveNotes] = useState('');
	const [open, setOpen] = useState(false);
	const [fileName, setFileName] = useState<string | null>(null);

	const [items, setItems] = useState(
		ITEMS.map(item => ({ ...item, availability: '', quantity: '', unitPrice: '', currency: '', total: '' }))
	);

	const inputStyle =
		'h-10 w-full rounded-md bg-transparent border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0';

	const updateItem = (
		index: number,
		field: 'availability' | 'quantity' | 'unitPrice' | 'currency',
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

	const grandTotal = items.reduce((sum, item) => {
		const total = parseFloat(item.total);
		return sum + (isNaN(total) ? 0 : total);
	}, 0);

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files?.[0]) {
			setFileName(e.target.files[0].name);
		}
	};

	return (
		<div className=''>
			<div className='grid grid-cols-12 gap-6 rounded-lg border bg-white px-3 pb-4 pt-3'>
				<div className='col-span-4 space-y-2'>
					<Label className={'ml-2'}>Select Vendor</Label>
					<Popover open={open} onOpenChange={setOpen}>
						<PopoverTrigger asChild>
							<Button variant='outline' className='w-full justify-between'>
								{selectedVendor
									? VENDORS.find(v => v.id.toString() === selectedVendor)?.name
									: 'Select Vendor...'}
								<ChevronDown className='ml-2 h-4 w-4 opacity-50' />
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-[--radix-popover-trigger-width] p-0'>
							<Command>
								<CommandInput placeholder='Search vendor...' />
								<CommandList>
									{VENDORS.map(vendor => (
										<CommandItem
											key={vendor.id}
											onSelect={() => {
												setSelectedVendor(vendor.id.toString());
												setOpen(false);
											}}
										>
											{vendor.name}
										</CommandItem>
									))}
								</CommandList>
							</Command>
						</PopoverContent>
					</Popover>
				</div>

				<div className='col-span-4 space-y-2'>
					<Label className={'ml-2'}>Valid Until</Label>
					<Input type='date' value={validUntil} onChange={e => setValidUntil(e.target.value)} />
				</div>

				<div className='col-span-4 space-y-2'>
					<Label className={'ml-2'}>Select Currency</Label>
					<Select>
						<SelectTrigger>
							<SelectValue placeholder='Select Currency' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='INR'>INR</SelectItem>
							<SelectItem value='USD'>USD</SelectItem>
							<SelectItem value='EUR'>EUR</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>

			<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
				<Table>
					<TableHeader className='bg-white'>
						<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
							<TableHead className='table-head w-20'>Item Code</TableHead>
							<TableHead className='table-head w-44'>Item Name</TableHead>
							<TableHead className='table-head w-44'>Brand & Model</TableHead>
							<TableHead className='table-head w-24'>Rqst. Qty</TableHead>
							<TableHead className='table-head w-24'>Quantity</TableHead>
							<TableHead className='table-head w-36'>Availability</TableHead>
							<TableHead className='table-head w-20'>UOM</TableHead>
							<TableHead className='table-head w-28'>Unit Price</TableHead>
							<TableHead className='table-head w-36'>Total Amount</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{items.map((item, index) => (
							<TableRow key={item.id} className={'divide-cell'}>
								<TableCell className='table-cell w-20'>{item.code}</TableCell>
								<TableCell className='table-cell w-44'>{item.name}</TableCell>
								<TableCell className='table-cell w-44'>
									{item.brand}, {item.model}
								</TableCell>
								<TableCell className='table-cell w-24'>100</TableCell>
								<TableCell className='w-24 pl-2 font-medium text-gray-600'>
									<input
										type='number'
										placeholder='Enter Qty'
										value={item.quantity}
										onChange={e => updateItem(index, 'quantity', e.target.value)}
										className={`${inputStyle} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
									/>
								</TableCell>
								<TableCell className='w-36 pl-2 font-medium text-gray-600'>
									<select
										value={item.availability}
										onChange={e => updateItem(index, 'availability', e.target.value)}
										className={`${inputStyle}`}
									>
										<option value=''>Select</option>
										<option value='available'>Available</option>
										<option value='partially-available'>Partially Available</option>
										<option value='unavailable'>Unavailable</option>
									</select>
								</TableCell>
								<TableCell className='table-cell w-20'>{item.uom}</TableCell>
								<TableCell className='w-28 pl-2 font-medium text-gray-600'>
									<input
										type='number'
										placeholder='Enter Price'
										value={item.unitPrice}
										onChange={e => updateItem(index, 'unitPrice', e.target.value)}
										className={`${inputStyle} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
									/>
								</TableCell>
								<TableCell className='table-cell w-36'>{item.total}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<div className='my-3 grid grid-cols-12 gap-4 rounded-lg border bg-white p-4'>
				<div className='col-span-6 space-y-2'>
					<Label className={'ml-2'}>Delivery Terms</Label>
					<Textarea
						placeholder='Enter delivery terms'
						value={inclusiveNotes}
						onChange={e => setInclusiveNotes(e.target.value)}
					/>
				</div>

				<div className='col-span-6 space-y-2'>
					<Label className={'ml-2'}>Payment Terms</Label>
					<Textarea
						placeholder='Enter payment terms'
						value={exclusiveNotes}
						onChange={e => setExclusiveNotes(e.target.value)}
					/>
				</div>

				<div className='col-span-6 space-y-2'>
					<Label className={'ml-2'}>Inclusive Notes</Label>
					<Textarea
						placeholder='Enter notes included in quotation'
						value={inclusiveNotes}
						onChange={e => setInclusiveNotes(e.target.value)}
					/>
				</div>

				<div className='col-span-6 space-y-2'>
					<Label className={'ml-2'}>Exclusive Notes</Label>
					<Textarea
						placeholder='Enter exclusions if any'
						value={exclusiveNotes}
						onChange={e => setExclusiveNotes(e.target.value)}
					/>
				</div>

				<div className='col-span-6 space-y-2'>
					<div className='space-y-2'>
						<Label htmlFor='attachment' className={'ml-2'}>
							Upload Attachment
						</Label>
						<Input id='attachment' type='file' onChange={handleFileChange} className='-mt-4 w-full' />

						{fileName && <div className='text-sm text-gray-600'>📎 {fileName}</div>}

						{/*<Button type="submit" className="mt-2">
								Submit
							</Button>*/}
					</div>
				</div>
			</div>

			<div className='my-6 flex justify-end px-4 text-right'>
				<div className='space-y-1'>
					<div className='text-base font-semibold text-gray-600'>Total Quotation Price:</div>
					<div className='text-xl font-bold text-gray-900'>₹ {grandTotal.toFixed(2)}</div>
				</div>
			</div>

			<div className='ml-auto flex justify-end space-x-2 pt-2'>
				<Button className='ml-auto bg-white' variant='outline' onClick={() => setOpen(false)}>
					<XIcon className='h-4 w-4' />
					Cancel
				</Button>

				<Button className='ml-auto'>
					<SaveIcon className='h-4 w-4' />
					Submit Quotation
				</Button>
			</div>
		</div>
	);
};
