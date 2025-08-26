import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { MATERIAL_CATEGORIES } from '@/constants/material-categories.constants';
import { Command, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Label } from '@/components/ui/label';
import { FilterCombobox } from '@/components/material-master/drawer/FilterCombobox';
import { Button } from '@/components/ui';
import { Plus, RefreshCcw, Save, XCircle } from 'lucide-react';
import { MaterialMasterDrawerTable } from '@/components/material-master/drawer/MaterialMasterDrawerTable';
import { AppPagination } from '@/components/A_shared/AppPagination';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

export const STATUS = [
	{ label: 'Active', value: 'active' },
	{ label: 'Inactive', value: 'inactive' },
	{ label: 'Maintenance', value: 'maintenance' },
];

export const TYPES = [
	{ label: 'Site', value: 'site' },
	{ label: 'Main', value: 'main' },
	{ label: 'Secondary', value: 'secondary' },
];

const WAREHOUSES = [
	{
		id: 1,
		name: 'MW-001 - Main Warehouse',
		location: '123 Industrial Avenue, Industrial City, State',
		managerName: 'John Smith',
		contactNumber: '+1-555-0101',
		status: 'In Stock',
		type: 'Site',
	},
	{
		id: 2,
		name: 'SW-002 - Secondary Warehouse',
		location: '456 Storage Street, Storage City, State',
		managerName: 'Jane Doe',
		contactNumber: '+1-555-0101',
		status: 'In Stock',
		type: 'Main',
	},
	{
		id: 3,
		name: 'SA-003 - Site A Warehouse',
		location: '789 Construction Site A, Site City, State',
		managerName: 'Mike Johnson',
		contactNumber: '+1-555-0101',
		status: 'Low Stock',
		type: 'Site',
	},
];

const PAGE_SIZE = 2;

export default function WarehouseListTable() {
	const [search, setSearch] = useState('');
	const [status, setStatus] = useState<string>('');
	const [type, setType] = useState<string>('');
	const [selected, setSelected] = useState<number[]>([]);
	const [page, setPage] = useState(1);

	const filteredData = useMemo(() => {
		return WAREHOUSES.filter(item => {
			const matchesSearch =
				item.name.toLowerCase().includes(search.toLowerCase()) ||
				item.location.toLowerCase().includes(search.toLowerCase());
			const matchesStatus = !status || item.status === status;
			const matchesType = !type || item.type === type;
			return matchesSearch && matchesStatus && matchesType;
		});
	}, [search, status, type]);

	const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
	const pageData = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return filteredData.slice(start, start + PAGE_SIZE);
	}, [filteredData, page]);

	const handleClearFilters = () => {
		setStatus('');
		setType('');
		setSearch('');
	};

	useEffect(() => {
		setPage(1);
	}, [search, status, type]);

	return (
		<div className='mt-3 flex w-full flex-col'>
			<div className='space-y-3'>
				<div className='rounded-lg border bg-white px-4 py-4'>
					<div className='grid grid-cols-12 gap-4'>
						<div className='col-span-5 mt-1'>
							<label className='filter-label'>Search Materials</label>
							<Input
								value={search}
								onChange={e => setSearch(e.target.value)}
								placeholder='Search material to add'
								className='mt-1 w-full'
							/>
						</div>
						<div className='col-span-3'>
							<FilterCombobox label='Status' options={STATUS} value={status} onChange={setStatus} />
						</div>
						<div className='col-span-3'>
							<FilterCombobox label='Type' options={TYPES} value={type} onChange={setType} />
						</div>
						<div className='col-span-1 m-auto w-full pt-5'>
							<Button variant='ghost' size='sm' className='text-destructive hover:text-destructive'>
								<XCircle className='h-4 w-4' />
								Clear Filters
							</Button>
						</div>
					</div>
				</div>

				<div className='flex-1 overflow-auto'>
					<div className='overflow-hidden rounded-lg border bg-white'>
						<Table className='rounded-lg bg-white'>
							<TableHeader>
								<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
									<TableHead className='table-head'>Name</TableHead>
									<TableHead className='table-head'>Location</TableHead>
									<TableHead className='table-head'>Manager Name</TableHead>
									<TableHead className='table-head'>Contact No</TableHead>
									<TableHead className='table-head'>Type</TableHead>
									<TableHead className='table-head'>Status</TableHead>
									<TableHead className='table-head'></TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{WAREHOUSES.map(warehouse => (
									<TableRow key={warehouse.id} className={'divide-cell'}>
										<TableCell className='cursor-pointer pl-4 font-medium text-gray-900 underline'>
											{warehouse.name}
										</TableCell>
										<TableCell className='table-cell'>{warehouse.location}</TableCell>
										<TableCell className='table-cell'>{warehouse.managerName}</TableCell>
										<TableCell className='table-cell'>{warehouse.contactNumber}</TableCell>
										<TableCell className='table-cell'>{warehouse.type}</TableCell>
										<TableCell className='table-cell'>{warehouse.status}</TableCell>
									</TableRow>
								))}
								{WAREHOUSES.length === 0 && (
									<TableRow>
										<TableCell colSpan={11} className='py-6 text-center text-muted-foreground'>
											No materials found.
										</TableCell>
									</TableRow>
								)}
							</TableBody>
						</Table>
					</div>

					<div className='my-auto mt-3 rounded-lg border bg-white p-3'>
						<AppPagination
							page={page}
							totalPages={totalPages}
							onPageChange={setPage}
							showRange={`Showing ${
								pageData.length ? (page - 1) * PAGE_SIZE + 1 : 0
							}-${(page - 1) * PAGE_SIZE + pageData.length} of ${filteredData.length}`}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}
