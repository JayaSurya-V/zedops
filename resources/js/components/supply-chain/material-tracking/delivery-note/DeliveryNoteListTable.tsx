import React, { useMemo, useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { AppPagination } from '@/components/A_shared/AppPagination';
import { FilterCombobox } from '@/components/material-master/drawer/FilterCombobox';
import { Command, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { Eye, Plus, XCircle } from 'lucide-react';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import CreateEditGoodReceiptForm from '@/components/supply-chain/material-tracking/good-receipt/CreateEditGoodReceiptForm';
import DrawerWrapperRightXl from '@/components/A_shared/DrawerWrapperRightXl';
import CreateEditDeliveryNoteForm from '@/components/supply-chain/material-tracking/delivery-note/CreateEditDeliveryNoteForm';

const PAGE_SIZE = 5;

const ISSUE_TYPES = [
	{ label: 'Site Execution', value: 'site' },
	{ label: 'Subcontractor', value: 'subcontractor' },
	{ label: 'Hire Vendor', value: 'hire' },
	{ label: 'Consumption', value: 'consumption' },
	{ label: 'Job Card', value: 'jobcard' },
];

const PROJECTS = ['Project A', 'Project B', 'Project C'];

const ISSUES = [
	{
		id: 1,
		issueNumber: 'ISS-001',
		project: 'Project A',
		type: 'site',
		warehouse: 'Main Warehouse',
		department: 'Execution',
		issueFor: 'Slab Casting',
		date: '2025-07-28',
		preparedBy: 'Arun Kumar',
		receiverName: 'Suresh R',
	},
	{
		id: 2,
		issueNumber: 'ISS-002',
		project: 'Project B',
		type: 'subcontractor',
		warehouse: 'Site A',
		department: 'Fabrication',
		issueFor: 'MS Welding',
		date: '2025-07-25',
		preparedBy: 'Deepa',
		receiverName: 'Manoj V',
	},
];

export default function DeliveryNoteListTable() {
	const [search, setSearch] = useState('');
	const [project, setProject] = useState('');
	const [type, setType] = useState('');
	const [page, setPage] = useState(1);
	const [openDrawer, setOpenDrawer] = useState(false);

	const filteredData = useMemo(() => {
		return ISSUES.filter(issue => {
			const matchesSearch = issue.issueNumber.toLowerCase().includes(search.toLowerCase());
			const matchesProject = !project || issue.project === project;
			const matchesType = !type || issue.type === type;
			return matchesSearch && matchesProject && matchesType;
		});
	}, [search, project, type]);

	const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
	const pageData = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return filteredData.slice(start, start + PAGE_SIZE);
	}, [filteredData, page]);

	useEffect(() => setPage(1), [search, project, type]);

	const handleClear = () => {
		setSearch('');
		setProject('');
		setType('');
	};

	return (
		<div className='mt-4 space-y-4'>
			<div className='rounded-lg border bg-gray-100 p-4'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div className='mb-4'>
						<div className='text-base font-bold'>Delivery Note</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>Material Issue / Delivery Note</div>
					</div>
					<div className='my-auto mb-4 flex items-center'>
						<Button variant={'default'} className={'mb-6'} onClick={() => setOpenDrawer(true)}>
							<Plus />
							Create Delivery Note
						</Button>
					</div>
				</div>

				{/* Filters */}
				<div className='rounded-lg border bg-white p-4'>
					<div className='grid grid-cols-12 gap-4'>
						<div className='col-span-4'>
							<label className='mb-1 ml-1 block text-xs font-semibold'>Search by Issue #</label>
							<Input value={search} onChange={e => setSearch(e.target.value)} placeholder='ISS-001...' />
						</div>
						<div className='col-span-3'>
							<label className='mb-1 ml-1 block text-xs font-semibold'>Project</label>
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
						<div className='col-span-3'>
							<FilterCombobox label='Issue Type' options={ISSUE_TYPES} value={type} onChange={setType} />
						</div>
						<div className='col-span-2 pt-6'>
							<Button variant='ghost' size='sm' className='text-destructive hover:text-destructive'>
								<XCircle className='h-4 w-4' />
								Clear Filters
							</Button>
						</div>
					</div>
				</div>

				{/* Table */}
				<div className='mt-4 rounded-lg border bg-white p-4'>
					<Table>
						<TableHeader>
							<TableRow className='bg-gray-100 text-xs font-semibold uppercase'>
								<TableHead className='pl-6'>Issue #</TableHead>
								<TableHead className='pl-6'>Project</TableHead>
								<TableHead className='pl-6'>Type</TableHead>
								<TableHead className='pl-6'>Warehouse</TableHead>
								<TableHead className='pl-6'>Department</TableHead>
								<TableHead className='pl-6'>Issue For</TableHead>
								<TableHead className='pl-6'>Issue Date</TableHead>
								<TableHead className='pl-6'>Prepared By</TableHead>
								<TableHead className='pl-6'>Receiver Name</TableHead>
								<TableHead className='pl-6'></TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{pageData.map(issue => (
								<TableRow key={issue.id}>
									<TableCell className='cursor-pointer pl-6 font-medium underline'>
										{issue.issueNumber}
									</TableCell>
									<TableCell className='pl-6'>{issue.project}</TableCell>
									<TableCell className='pl-6'>
										{ISSUE_TYPES.find(t => t.value === issue.type)?.label}
									</TableCell>
									<TableCell className='pl-6'>{issue.warehouse}</TableCell>
									<TableCell className='pl-6'>{issue.department}</TableCell>
									<TableCell className='pl-6'>{issue.issueFor}</TableCell>
									<TableCell className='pl-6'>{issue.date}</TableCell>
									<TableCell className='pl-6'>{issue.preparedBy}</TableCell>
									<TableCell className='pl-6'>{issue.receiverName}</TableCell>
									<TableCell className='flex pl-6'>
										<Buttonxs
											label='View'
											icon={<Eye size={14} />}
											className='bg-accent text-white'
											onClick={() => {}}
										/>
										<Buttonxs
											label='Edit'
											icon={<PencilSquareIcon className='h-3 w-3' />}
											className='ml-2 bg-primary text-white'
											onClick={() => {}}
										/>
										<Buttonxs
											label='Delete'
											icon={<TrashIcon className='h-3 w-3' />}
											className='ml-2 bg-destructive text-white'
											onClick={() => {}}
										/>
									</TableCell>
								</TableRow>
							))}
							{pageData.length === 0 && (
								<TableRow>
									<TableCell colSpan={10} className='py-6 text-center text-gray-500'>
										No records found.
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>

					<AppPagination
						page={page}
						totalPages={totalPages}
						onPageChange={setPage}
						showRange={`Showing ${(page - 1) * PAGE_SIZE + 1}-${(page - 1) * PAGE_SIZE + pageData.length} of ${filteredData.length}`}
					/>
				</div>

				<DrawerWrapperRightXl open={openDrawer} setOpen={setOpenDrawer} title='Create Delivery Note'>
					<CreateEditDeliveryNoteForm />
				</DrawerWrapperRightXl>
			</div>
		</div>
	);
}
