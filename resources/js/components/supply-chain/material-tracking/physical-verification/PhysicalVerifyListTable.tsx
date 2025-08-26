import React, { useMemo, useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { AppPagination } from '@/components/A_shared/AppPagination';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { Eye, Plus, XCircle } from 'lucide-react';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import DrawerWrapperRightXl from '@/components/A_shared/DrawerWrapperRightXl';
import CreateEditPhysicalVerifyForm from '@/components/supply-chain/material-tracking/physical-verification/CreateEditPhysicalVerifyForm';

const PAGE_SIZE = 5;

const PROJECTS = ['Project A', 'Project B', 'Project C'];

const VERIFICATIONS = [
	{
		id: 1,
		verificationNumber: 'VER-001',
		project: 'Project A',
		verifiedBy: 'John Doe',
		date: '2025-07-28',
		items: 8,
		status: 'Completed',
	},
	{
		id: 2,
		verificationNumber: 'VER-002',
		project: 'Project B',
		verifiedBy: 'Jane Smith',
		date: '2025-07-25',
		items: 5,
		status: 'Pending',
	},
];

export default function PhysicalVerifyListTable() {
	const [search, setSearch] = useState('');
	const [project, setProject] = useState('');
	const [page, setPage] = useState(1);
	const [openDrawer, setOpenDrawer] = useState(false);

	const filteredData = useMemo(() => {
		return VERIFICATIONS.filter(entry => {
			const matchesSearch = entry.verificationNumber.toLowerCase().includes(search.toLowerCase());
			const matchesProject = !project || entry.project === project;
			return matchesSearch && matchesProject;
		});
	}, [search, project]);

	const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
	const pageData = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return filteredData.slice(start, start + PAGE_SIZE);
	}, [filteredData, page]);

	useEffect(() => setPage(1), [search, project]);

	const handleClear = () => {
		setSearch('');
		setProject('');
	};

	return (
		<div className='mt-4 space-y-4'>
			<div className='rounded-lg border bg-gray-100 p-4'>
				<div className='ml-2 flex items-center justify-between space-y-2'>
					<div className='mb-4'>
						<div className='text-base font-bold'>Physical Verification</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>
							View and record physical verification of stock at project sites or warehouses.
						</div>
					</div>
					<div className='my-auto mb-4 flex items-center'>
						<Button variant='default' className='mb-6' onClick={() => setOpenDrawer(true)}>
							<Plus />
							Start Verification
						</Button>
					</div>
				</div>

				<div className='rounded-lg border bg-white p-4'>
					<div className='grid grid-cols-12 gap-4'>
						<div className='col-span-5'>
							<label className='mb-2 ml-1 block text-xs font-semibold'>Search by Verification #</label>
							<Input value={search} onChange={e => setSearch(e.target.value)} placeholder='VER-001...' />
						</div>
						<div className='col-span-5'>
							<label className='mb-2 ml-1 block text-xs font-semibold'>Project</label>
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
						<div className='col-span-2 pt-6'>
							<Button variant='ghost' size='sm' className='text-destructive hover:text-destructive'>
								<XCircle className='h-4 w-4' />
								Clear Filters
							</Button>
						</div>
					</div>
				</div>

				<div className='mt-4 rounded-lg border bg-white p-4'>
					<Table>
						<TableHeader>
							<TableRow className='bg-gray-100 text-xs font-semibold uppercase'>
								<TableHead className='pl-8 text-gray-700'>Verification #</TableHead>
								<TableHead className='pl-8 text-gray-700'>Project</TableHead>
								<TableHead className='pl-8 text-gray-700'>Verified By</TableHead>
								<TableHead className='pl-8 text-gray-700'>Date</TableHead>
								<TableHead className='pl-8 text-gray-700'>Items</TableHead>
								<TableHead className='pl-8 text-gray-700'>Status</TableHead>
								<TableHead className='pl-8 text-gray-700'></TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{pageData.map(entry => (
								<TableRow key={entry.id}>
									<TableCell className='cursor-pointer pl-8 font-medium text-gray-900 underline'>
										{entry.verificationNumber}
									</TableCell>
									<TableCell className='pl-8 text-gray-900'>{entry.project}</TableCell>
									<TableCell className='pl-8 text-gray-900'>{entry.verifiedBy}</TableCell>
									<TableCell className='pl-8 text-gray-900'>{entry.date}</TableCell>
									<TableCell className='pl-8 text-gray-900'>{entry.items}</TableCell>
									<TableCell className='pl-8 text-gray-900'>{entry.status}</TableCell>
									<TableCell className='flex pl-8 text-gray-900'>
										<Buttonxs
											label='View'
											icon={<Eye size={14} />}
											className='bg-accent text-white'
										/>
										<Buttonxs
											label='Edit'
											icon={<PencilSquareIcon className='h-3 w-3' />}
											className='ml-2 bg-primary text-white'
										/>
										<Buttonxs
											label='Delete'
											icon={<TrashIcon className='h-3 w-3' />}
											className='ml-2 bg-destructive text-white'
										/>
									</TableCell>
								</TableRow>
							))}
							{pageData.length === 0 && (
								<TableRow>
									<TableCell colSpan={7} className='py-6 text-center text-gray-500'>
										No verifications found.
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

				<DrawerWrapperRightXl
					open={openDrawer}
					setOpen={setOpenDrawer}
					title='Start Physical Verification'
					children={<CreateEditPhysicalVerifyForm />}
				/>
			</div>
		</div>
	);
}
