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
import { QuoteRequest } from '@/interface/procurement/quotations.interface';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';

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

export const CreateEditQuotationForm = ({
	selectedQuote,
	isViewMode,
}: {
	selectedQuote: string | null;
	isViewMode: boolean;
}) => {
	const [selectedVendor, setSelectedVendor] = useState<string>('');
	const [validUntil, setValidUntil] = useState<string>('');
	const [inclusiveNotes, setInclusiveNotes] = useState('');
	const [exclusiveNotes, setExclusiveNotes] = useState('');
	const [open, setOpen] = useState(false);
	const [fileName, setFileName] = useState<string | null>(null);
	const [payload, setPayload] = useState<QuoteRequest>();
	const [currency, setCurrency] = useState<string>('');
	const [errors, setErrors] = useState<{ [key: string]: string }>({});
	const [loading, setLoading] = useState(false);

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

	const validateForm = () => {
		const newErrors: { [key: string]: string } = {};

		if (!selectedVendor) newErrors.vendor = 'Vendor is required';
		if (!validUntil) newErrors.validUntil = 'Valid until date is required';
		if (!currency) newErrors.currency = 'Currency is required';

		if (items.length === 0) {
			newErrors.items = 'At least one item is required';
		} else {
			items.forEach((item, idx) => {
				if (!item.quantity || parseFloat(item.quantity) <= 0) {
					newErrors[`item_quantity_${idx}`] = 'Quantity is required';
				}
				if (!item.unitPrice || parseFloat(item.unitPrice) <= 0) {
					newErrors[`item_price_${idx}`] = 'Unit price is required';
				}
				if (!item.availability) {
					newErrors[`item_availability_${idx}`] = 'Availability status is required';
				}
			});
		}

		if (!inclusiveNotes.trim()) newErrors.inclusiveNotes = 'Inclusive notes required';
		if (!exclusiveNotes.trim()) newErrors.exclusiveNotes = 'Exclusive notes required';

		if (!inclusiveNotes.trim()) newErrors.deliveryTerm = 'Delivery terms required';
		if (!exclusiveNotes.trim()) newErrors.paymentTerm = 'Payment terms required';

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async () => {
		if (!validateForm()) {
			console.warn('Validation failed:', errors);
			return;
		}

		const quotationPayload: any = {
			collected_quotes: items.map(item => ({
				vendor_id: selectedVendor,
				quote_id: selectedQuote ?? '',
				material_id: item.id.toString(),
				item_code: item.code,
				item_name: item.name,
				brand: item.brand,
				model: item.model,
				required_qty: '100', // currently hardcoded in UI
				available_qty: item.quantity,
				availability_status: item.availability,
				uom: item.uom,
				unit_price: item.unitPrice,
				total_amt: item.total,
			})),
			quote_id: selectedQuote,
			delivery_term: inclusiveNotes, // ⚠️ UI labels are swapped: update if needed
			payment_term: exclusiveNotes,
			inclusive_notes: inclusiveNotes,
			exclusive_notes: exclusiveNotes,
			attachments: fileName ? [fileName] : [],
			currency: currency,
			total_quote_price: grandTotal.toFixed(2),
			valid_until_date: validUntil,
		};

		setPayload(quotationPayload);

		try {
			await handleEditQuotation(quotationPayload);
		} catch (err) {
			console.error(err);
			setLoading(false);
		}
	};

	const handleEditQuotation = async (payload: any) => {
		router.put(route('quotations.update'), payload, {
			preserveScroll: true,
			onSuccess: () => {
				Toast.success('RFQ Updated');
				router.visit('/supply-chain/procurements');
			},
			onError: errors => {
				console.error('Update error:', errors);
				Toast.error('Please try again.');
			},
			onFinish: () => setLoading(false),
		});
	};

	return (
		<div className=''>
			<div className='grid grid-cols-12 gap-6 rounded-lg border bg-white px-3 pb-4 pt-3'>
				<div className='col-span-4 space-y-2'>
					<Label className={'ml-2'}>Select Vendor</Label>
					<Popover open={open} onOpenChange={setOpen}>
						<PopoverTrigger asChild>
							<Button variant='outline' className='w-full justify-between' disabled={isViewMode}>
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
					{errors.vendor && (
						<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>{errors.vendor}</p>
					)}
				</div>

				<div className='col-span-4 space-y-2'>
					<Label className={'ml-2'}>Valid Until</Label>
					<Input
						type='date'
						value={validUntil}
						onChange={e => setValidUntil(e.target.value)}
						disabled={isViewMode}
					/>
					{errors.validUntil && (
						<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>{errors.validUntil}</p>
					)}
				</div>

				<div className='col-span-4 space-y-2'>
					<Label className={'ml-2'}>Select Currency</Label>
					<Select value={currency} onValueChange={setCurrency} disabled={isViewMode}>
						<SelectTrigger>
							<SelectValue placeholder='Select Currency' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='INR'>INR</SelectItem>
							<SelectItem value='USD'>USD</SelectItem>
							<SelectItem value='EUR'>EUR</SelectItem>
						</SelectContent>
					</Select>
					{errors.currency && (
						<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>{errors.currency}</p>
					)}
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
										disabled={isViewMode}
									/>
									{errors[`item_quantity_${index}`] && (
										<p className='mt-1 text-xs font-semibold text-destructive'>
											{errors[`item_quantity_${index}`]}
										</p>
									)}
								</TableCell>
								<TableCell className='w-36 pl-2 font-medium text-gray-600'>
									<select
										value={item.availability}
										onChange={e => updateItem(index, 'availability', e.target.value)}
										className={`${inputStyle}`}
										disabled={isViewMode}
									>
										<option value=''>Select</option>
										<option value='available'>Available</option>
										<option value='partially-available'>Partially Available</option>
										<option value='unavailable'>Unavailable</option>
									</select>
									{errors[`item_availability_${index}`] && (
										<p className='mt-1 text-xs font-semibold text-destructive'>
											{errors[`item_availability_${index}`]}
										</p>
									)}
								</TableCell>
								<TableCell className='table-cell w-20'>{item.uom}</TableCell>
								<TableCell className='w-28 pl-2 font-medium text-gray-600'>
									<input
										type='number'
										placeholder='Enter Price'
										value={item.unitPrice}
										onChange={e => updateItem(index, 'unitPrice', e.target.value)}
										className={`${inputStyle} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
										disabled={isViewMode}
									/>
									{errors[`item_price_${index}`] && (
										<p className='mt-1 text-xs font-semibold text-destructive'>
											{errors[`item_price_${index}`]}
										</p>
									)}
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
					{errors.deliveryTerm && (
						<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>{errors.deliveryTerm}</p>
					)}
				</div>

				<div className='col-span-6 space-y-2'>
					<Label className={'ml-2'}>Payment Terms</Label>
					<Textarea
						placeholder='Enter payment terms'
						value={exclusiveNotes}
						onChange={e => setExclusiveNotes(e.target.value)}
						disabled={isViewMode}
					/>
					{errors.paymentTerm && (
						<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>{errors.paymentTerm}</p>
					)}
				</div>

				<div className='col-span-6 space-y-2'>
					<Label className={'ml-2'}>Inclusive Notes</Label>
					<Textarea
						placeholder='Enter notes included in quotation'
						value={inclusiveNotes}
						onChange={e => setInclusiveNotes(e.target.value)}
						disabled={isViewMode}
					/>
					{errors.inclusiveNotes && (
						<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>{errors.inclusiveNotes}</p>
					)}
				</div>

				<div className='col-span-6 space-y-2'>
					<Label className={'ml-2'}>Exclusive Notes</Label>
					<Textarea
						placeholder='Enter exclusions if any'
						value={exclusiveNotes}
						onChange={e => setExclusiveNotes(e.target.value)}
						disabled={isViewMode}
					/>
					{errors.exclusiveNotes && (
						<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>{errors.exclusiveNotes}</p>
					)}
				</div>

				<div className='col-span-6 space-y-2'>
					<div className='space-y-2'>
						<Label htmlFor='attachment' className={'ml-2'}>
							Upload Attachment
						</Label>
						<Input
							id='attachment'
							type='file'
							onChange={handleFileChange}
							className='-mt-4 w-full'
							disabled={isViewMode}
						/>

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
				<Button
					className='ml-auto bg-white'
					variant='outline'
					onClick={() => setOpen(false)}
					disabled={isViewMode}
				>
					<XIcon className='h-4 w-4' />
					Cancel
				</Button>

				<Button className='ml-auto' onClick={handleSubmit} disabled={isViewMode}>
					<SaveIcon className='h-4 w-4' />
					Submit Quotation
				</Button>
			</div>
		</div>
	);
};
