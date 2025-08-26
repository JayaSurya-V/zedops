import React, { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
	ArrowDownIcon,
	ArrowUpIcon,
	Check,
	ChevronDown,
	ChevronsUpDown,
	Eye,
	PlusIcon,
	SaveIcon,
	SendIcon,
	SendToBackIcon,
	Trash2,
	XIcon,
} from 'lucide-react';
import MaterialMasterDrawer from '@/components/material-master/drawer/MaterialMasterDrawer';
import { CheckIcon } from '@heroicons/react/20/solid';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { MRDetailsCard } from '@/components/requests/material-request/MRDetailsCard';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { MoveDown } from 'lucide';

export const STATIC_PROJECTS = [
	{ label: 'Skyline Towers', value: '1' },
	{ label: 'Greenwood Residency', value: '2' },
	{ label: 'Orchid Villas', value: '3' },
];

export const STATIC_DELIVERY_LOCATION = [
	{ label: 'Site A Warehouse', value: '1' },
	{ label: 'Site B Warehouse', value: '2' },
	{ label: 'Main Warehouse', value: '3' },
];

const INITIAL_ITEM = {
	id: '',
	code: '',
	name: '',
	spec: '',
	brand: '',
	model: '',
	quantity: '',
};

const TRANSFER_REQUEST_ITEMS = [
	{
		id: 1,
		code: 'PC1001',
		name: 'Portland Cement',
		brand: 'Ultratech',
		model: 'OPC 43',
		uom: 'Bags',
		quantity: '10',
	},
	{
		id: 3,
		code: 'EC3003',
		name: 'Electrical Cable',
		brand: 'Havells',
		model: '3C 1.5mm',
		uom: 'Rolls',
		quantity: '20',
	},
];

const PURCHASE_REQUEST_ITEMS = [
	{
		id: 1,
		code: 'PC1001',
		name: 'Portland Cement',
		brand: 'Ultratech',
		model: 'OPC 43',
		uom: 'Bags',
		quantity: '90',
	},
	{ id: 2, code: 'TMT2002', name: 'TMT Bar 16mm', brand: 'Tata', model: 'TMT 500D', uom: 'Nos', quantity: '250' },
	{
		id: 3,
		code: 'EC3003',
		name: 'Electrical Cable',
		brand: 'Havells',
		model: '3C 1.5mm',
		uom: 'Rolls',
		quantity: '30',
	},
];

export const StockAvailabilityForm: React.FC = () => {
	const [mrId, setMrId] = useState('');

	return (
		<div className='space-y-4'>
			<MRDetailsCard />

			{/*  TRANSFER REQUEST  */}
			<div className='rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-2 space-y-1'>
						<div className='mb-2'>
							<Badge>In Stock Items</Badge>
						</div>
						<div className='text-base font-bold'>Transfer Request</div>
						<div className='text-sm font-medium text-gray-500'>
							Based on the above line items, in stock items will be requested to inventory.
						</div>
					</div>
				</div>

				<div className='grid grid-cols-6 gap-6 rounded-lg border bg-white px-5 pb-5 pt-4'>
					<div className='col-span-2 space-y-2'>
						<label className={'label'}>Assignee</label>
						<Input value={''} placeholder='Add Assignee' />
					</div>

					<div className='col-span-1 space-y-2'>
						<label className={'label'}>Due Date</label>
						<Input
							value={mrId}
							type={'date'}
							onChange={e => setMrId(e.target.value)}
							placeholder='Add Assignee'
						/>
					</div>

					<div className='col-span-3 space-y-2'>
						<label className={'label'}>Other Notes</label>
						<Input value={''} placeholder='Add other notes..' />
					</div>
				</div>

				<div className='mt-2 overflow-hidden rounded-lg border bg-white'>
					<Table>
						<TableHeader className='bg-white'>
							<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
								<TableHead className='table-head'>Item Code</TableHead>
								<TableHead className='table-head'>Item Name</TableHead>
								<TableHead className='table-head'>Specifications</TableHead>
								<TableHead className='table-head'>Brand & Model</TableHead>
								<TableHead className='table-head'>Requested Quantity</TableHead>
								<TableHead className='table-head'></TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{TRANSFER_REQUEST_ITEMS.map((item, index) => (
								<TableRow key={item.id} className={'divide-cell'}>
									<TableCell className='table-cell'>{item.code}</TableCell>
									<TableCell className='table-cell'>
										{item.name}
										<div className='mt-1 text-xs'>Material Description</div>
									</TableCell>
									<TableCell className='table-cell'>Other Specification Related to Item</TableCell>
									<TableCell className='table-cell'>
										{item.brand}
										<div className='mt-1 text-xs'>{item.model}</div>
									</TableCell>
									<TableCell className='table-cell'>
										<div className='font-bold text-gray-900'>{item.quantity}</div>
										<div className='mt-1 text-xs'>{item.uom}</div>
									</TableCell>
									<TableCell className='table-cell'>
										<div className='flex space-x-2'>
											<Buttonxs
												label='Move to Purchase'
												icon={<ArrowDownIcon size={14} />}
												className='bg-accent text-white'
												onClick={() => {}}
											/>
											<Buttonxs
												label='Delete'
												icon={<Trash2 size={14} />}
												className='bg-destructive text-white'
												onClick={() => {}}
											/>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				<div className='mb-2 mt-5'>
					<div className='flex justify-center space-x-2'>
						<Button className='bg-white' variant='secondary' onClick={() => {}}>
							<SaveIcon />
							Save as Draft
						</Button>

						<Button>
							<SendIcon />
							Create Transfer Request
						</Button>
					</div>
				</div>
			</div>

			{/*  PURCHASE REQUEST  */}
			<div className='rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-2 space-y-1'>
						<div className='mb-2'>
							<Badge variant={'destructive'}>Out Stock Items</Badge>
						</div>
						<div className='text-base font-bold'>Purchase Request</div>
						<div className='text-sm font-medium text-gray-500'>
							Based on the above line items, out stock items will be requested to purchase.
						</div>
					</div>
				</div>

				<div className='grid grid-cols-6 gap-6 rounded-lg border bg-white px-5 pb-5 pt-4'>
					<div className='col-span-2 space-y-2'>
						<label className={'label'}>Assignee</label>
						<Input value={''} placeholder='Add Assignee' />
					</div>

					<div className='col-span-1 space-y-2'>
						<label className={'label'}>Due Date</label>
						<Input
							value={mrId}
							type={'date'}
							onChange={e => setMrId(e.target.value)}
							placeholder='Add Assignee'
						/>
					</div>

					<div className='col-span-3 space-y-2'>
						<label className={'label'}>Other Notes</label>
						<Input value={''} placeholder='Add other notes..' />
					</div>
				</div>

				<div className='mt-2 overflow-hidden rounded-lg border bg-white'>
					<Table>
						<TableHeader className='bg-white'>
							<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
								<TableHead className='table-head'>Item Code</TableHead>
								<TableHead className='table-head'>Item Name</TableHead>
								<TableHead className='table-head'>Specifications</TableHead>
								<TableHead className='table-head'>Brand & Model</TableHead>
								<TableHead className='table-head'>Requested Quantity</TableHead>
								<TableHead className='table-head'></TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{PURCHASE_REQUEST_ITEMS.map((item, index) => (
								<TableRow key={item.id} className={'divide-cell'}>
									<TableCell className='table-cell'>{item.code}</TableCell>
									<TableCell className='table-cell'>
										{item.name}
										<div className='mt-1 text-xs'>Material Description</div>
									</TableCell>
									<TableCell className='table-cell'>Other Specification Related to Item</TableCell>
									<TableCell className='table-cell'>
										{item.brand}
										<div className='mt-1 text-xs'>{item.model}</div>
									</TableCell>
									<TableCell className='table-cell'>
										<div className='font-bold text-gray-900'>{item.quantity}</div>
										<div className='mt-1 text-xs'>{item.uom}</div>
									</TableCell>
									<TableCell className='table-cell'>
										<div className='flex space-x-2'>
											<Buttonxs
												label='Move to Transfer'
												icon={<ArrowUpIcon size={14} />}
												className='bg-accent text-white'
												onClick={() => {}}
											/>
											<Buttonxs
												label='Delete'
												icon={<Trash2 size={14} />}
												className='bg-destructive text-white'
												onClick={() => {}}
											/>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				<div className='mb-2 mt-5'>
					<div className='flex justify-center space-x-2'>
						<Button className='bg-white' variant='secondary' onClick={() => {}}>
							<SaveIcon />
							Save as Draft
						</Button>

						<Button>
							<SendIcon />
							Create Purchase Request
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};
