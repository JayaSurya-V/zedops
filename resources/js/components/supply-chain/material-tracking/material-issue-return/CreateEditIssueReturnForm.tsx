import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Command, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle } from 'lucide-react';

const ITEMS = [
	{ id: 1, code: 'PC1001', name: 'Portland Cement', brand: 'Ultratech', model: 'OPC 43', uom: 'Bags' },
	{ id: 2, code: 'TMT2002', name: 'TMT Bar 16mm', brand: 'Tata', model: 'TMT 500D', uom: 'Nos' },
	{ id: 3, code: 'EC3003', name: 'Electrical Cable', brand: 'Havells', model: '3C 1.5mm', uom: 'Rolls' },
];

const PROJECTS = ['Project A', 'Project B', 'Project C'];
const WAREHOUSES = ['Main Warehouse', 'Site A', 'Secondary'];

export default function CreateEditIssueReturnForm() {
	const [project, setProject] = useState('');
	const [warehouse, setWarehouse] = useState('');
	const [returnLocation, setReturnLocation] = useState('');
	const [remarks, setRemarks] = useState('');

	const [items, setItems] = useState(
		ITEMS.map(item => ({
			...item,
			issuedQuantity: '100', // assume pre-issued quantity
			returnedQuantity: '',
			damagedQuantity: '',
			unitPrice: '',
			total: '',
		}))
	);

	const inputStyle =
		'h-10 w-full rounded-md bg-transparent border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0';

	const updateItem = (
		index: number,
		field: 'returnedQuantity' | 'damagedQuantity' | 'unitPrice',
		value: string
	) => {
		const newItems = [...items];
		newItems[index][field] = value;

		const returnQty = parseFloat(newItems[index].returnedQuantity);
		const unitPrice = parseFloat(newItems[index].unitPrice);
		if (!isNaN(returnQty) && !isNaN(unitPrice)) {
			newItems[index].total = (returnQty * unitPrice).toFixed(2);
		} else {
			newItems[index].total = '';
		}

		setItems(newItems);
	};

	return (
		<div className='mt-4 space-y-4 px-4'>
			<div className='rounded-lg border bg-white p-6'>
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

					{/* Return Location */}
					<div className='col-span-4'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Return Location</label>
						<Input
							value={returnLocation}
							onChange={e => setReturnLocation(e.target.value)}
							placeholder='Enter location'
						/>
					</div>

					{/* Remarks */}
					<div className='col-span-12'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Remarks</label>
						<Textarea
							value={remarks}
							onChange={e => setRemarks(e.target.value)}
							placeholder='Any notes for this return...'
							className='w-full'
						/>
					</div>

					{/* Attachment */}
					<div className='col-span-4'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Upload Attachment</label>
						<Input type={'file'} />
					</div>
				</div>
			</div>

			{/* Table */}
			<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
				<Table>
					<TableHeader className='bg-white'>
						<TableRow className='text-xs/6 font-bold uppercase'>
							<TableHead className='w-20 pl-4'>Item Code</TableHead>
							<TableHead className='w-44 pl-4'>Item Name</TableHead>
							<TableHead className='w-44 pl-4'>Brand & Model</TableHead>
							<TableHead className='w-24 pl-4'>Issued Qty</TableHead>
							<TableHead className='w-28 pl-4'>Returned Qty</TableHead>
							{/*<TableHead className='w-28 pl-4'>Damaged Qty</TableHead>*/}
							<TableHead className='w-20 pl-4'>UOM</TableHead>
							{/*<TableHead className='w-28 pl-4'>Unit Price</TableHead>
							<TableHead className='w-36 pl-4'>Total Amount</TableHead>*/}
						</TableRow>
					</TableHeader>
					<TableBody>
						{items.map((item, index) => (
							<TableRow key={item.id}>
								<TableCell className='pl-4 text-gray-700'>{item.code}</TableCell>
								<TableCell className='pl-4 text-gray-700'>{item.name}</TableCell>
								<TableCell className='pl-4 text-gray-700'>{item.brand}, {item.model}</TableCell>
								<TableCell className='pl-4 text-gray-500'>{item.issuedQuantity}</TableCell>
								<TableCell className='pl-4'>
									<input
										type='number'
										value={item.returnedQuantity}
										onChange={e => updateItem(index, 'returnedQuantity', e.target.value)}
										className={inputStyle}
										placeholder='Returned'
									/>
								</TableCell>
								{/*<TableCell className='pl-4'>
									<input
										type='number'
										value={item.damagedQuantity}
										onChange={e => updateItem(index, 'damagedQuantity', e.target.value)}
										className={inputStyle}
										placeholder='Damaged'
									/>
								</TableCell>*/}
								<TableCell className='pl-4 text-gray-500'>{item.uom}</TableCell>
								{/*<TableCell className='pl-4'>
									<input
										type='number'
										value={item.unitPrice}
										onChange={e => updateItem(index, 'unitPrice', e.target.value)}
										className={inputStyle}
										placeholder='Unit Price'
									/>
								</TableCell>
								<TableCell className='pl-4 text-gray-700'>{item.total}</TableCell>*/}
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			{/* Submit */}
			<div className='ml-auto flex'>
				<Button variant='default' className='ml-auto'>
					<CheckCircle />
					Confirm Return
				</Button>
			</div>
		</div>
	);
}
