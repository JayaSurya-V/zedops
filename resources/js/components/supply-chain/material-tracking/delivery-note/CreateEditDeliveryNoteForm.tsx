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
	{ id: 1, code: 'PC1001', name: 'Portland Cement', brand: 'Ultratech', model: 'OPC 43', stockQty: 120, blockedQty: 10, balanceQty: 110 },
	{ id: 2, code: 'TMT2002', name: 'TMT Bar 16mm', brand: 'Tata', model: 'TMT 500D', stockQty: 200, blockedQty: 20, balanceQty: 180 },
	{ id: 3, code: 'EC3003', name: 'Electrical Cable', brand: 'Havells', model: '3C 1.5mm', stockQty: 50, blockedQty: 5, balanceQty: 45 },
];

const ISSUE_TYPES = [
	{ label: 'Site Execution', value: 'site' },
	{ label: 'Subcontractor', value: 'subcontractor' },
	{ label: 'Hire Vendor', value: 'hire' },
	{ label: 'Consumption', value: 'consumption' },
	{ label: 'Job Card', value: 'jobcard' },
];

const DEPARTMENTS = ['Transport', 'Project', 'Purchase', 'Finance', 'Accounts'];
const PROJECTS = ['Project A', 'Project B', 'Project C'];
const WAREHOUSES = ['Main Warehouse', 'Site A', 'Secondary'];

export default function CreateEditDeliveryNoteForm() {
	const [project, setProject] = useState('');
	const [warehouse, setWarehouse] = useState('');
	const [issueType, setIssueType] = useState('');
	const [department, setDepartment] = useState('');
	const [preparedBy, setPreparedBy] = useState('');
	const [receiverName, setReceiverName] = useState('');
	const [remarks, setRemarks] = useState('');

	const [items, setItems] = useState(
		ITEMS.map(item => ({
			...item,
			issueQty: '',
			amount: '',
		}))
	);

	const inputStyle =
		'h-10 w-full rounded-md bg-transparent border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0';

	// @ts-ignore
	const updateItem = (index, field, value) => {
		const newItems = [...items];
		// @ts-ignore
		newItems[index][field] = value;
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
								<Button variant='outline' className='w-full justify-start'>{project || 'Select project'}</Button>
							</PopoverTrigger>
							<PopoverContent className='w-full p-0'>
								<Command>
									<CommandInput placeholder='Search project...' />
									<CommandList>
										{PROJECTS.map(p => (
											<CommandItem key={p} onSelect={() => setProject(p)}>{p}</CommandItem>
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
								<Button variant='outline' className='w-full justify-start'>{warehouse || 'Select warehouse'}</Button>
							</PopoverTrigger>
							<PopoverContent className='w-full p-0'>
								<Command>
									<CommandInput placeholder='Search warehouse...' />
									<CommandList>
										{WAREHOUSES.map(w => (
											<CommandItem key={w} onSelect={() => setWarehouse(w)}>{w}</CommandItem>
										))}
									</CommandList>
								</Command>
							</PopoverContent>
						</Popover>
					</div>

					{/* Issue Type */}
					<div className='col-span-4'>
						<FilterCombobox label='Requested Type' options={ISSUE_TYPES} value={issueType} onChange={setIssueType} />
					</div>

					{/* Department */}
					<div className='col-span-4'>
						<Popover>
							<PopoverTrigger asChild>
								<Button variant='outline' className='w-full justify-start'>{department || 'Select Department'}</Button>
							</PopoverTrigger>
							<PopoverContent className='w-full p-0'>
								<Command>
									<CommandInput placeholder='Search department...' />
									<CommandList>
										{DEPARTMENTS.map(d => (
											<CommandItem key={d} onSelect={() => setDepartment(d)}>{d}</CommandItem>
										))}
									</CommandList>
								</Command>
							</PopoverContent>
						</Popover>
					</div>

					{/* Prepared By */}
					<div className='col-span-4'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Prepared By</label>
						<Input value={preparedBy} onChange={e => setPreparedBy(e.target.value)} placeholder='Enter name' />
					</div>

					{/* Receiver Name */}
					<div className='col-span-4'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Receiver Name</label>
						<Input value={receiverName} onChange={e => setReceiverName(e.target.value)} placeholder='Enter name' />
					</div>

					{/* Remarks */}
					<div className='col-span-12'>
						<label className='mb-1 ml-1 block text-xs font-semibold'>Remarks</label>
						<Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder='Remarks...' />
					</div>
				</div>
			</div>

			<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
				<Table>
					<TableHeader className='bg-white'>
						<TableRow className='text-xs/6 font-bold uppercase'>
							<TableHead className='pl-4'>Item Code</TableHead>
							<TableHead className='pl-4'>Item Name</TableHead>
							<TableHead className='pl-4'>Brand & Model</TableHead>
							<TableHead className='pl-4'>Stock Qty</TableHead>
							<TableHead className='pl-4'>Blocked Qty</TableHead>
							<TableHead className='pl-4'>Balance Qty</TableHead>
							<TableHead className='pl-4'>Issue Qty</TableHead>
							<TableHead className='pl-4'>Amount</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{items.map((item, index) => (
							<TableRow key={item.id}>
								<TableCell className='pl-4'>{item.code}</TableCell>
								<TableCell className='pl-4'>{item.name}</TableCell>
								<TableCell className='pl-4'>{item.brand}, {item.model}</TableCell>
								<TableCell className='pl-4'>{item.stockQty}</TableCell>
								<TableCell className='pl-4'>{item.blockedQty}</TableCell>
								<TableCell className='pl-4'>{item.balanceQty}</TableCell>
								<TableCell className='pl-4'>
									<input
										type='number'
										value={item.issueQty}
										onChange={e => updateItem(index, 'issueQty', e.target.value)}
										className={inputStyle}
									/>
								</TableCell>
								<TableCell className='pl-4'>
									<input
										type='number'
										value={item.amount}
										onChange={e => updateItem(index, 'amount', e.target.value)}
										className={inputStyle}
									/>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<div className='ml-auto flex'>
				<Button variant='default' className='ml-auto'>
					<CheckCircle className='mr-2 h-4 w-4' /> Confirm
				</Button>
			</div>
		</div>
	);
}
