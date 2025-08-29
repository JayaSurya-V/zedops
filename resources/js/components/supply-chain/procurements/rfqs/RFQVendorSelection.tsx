import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Command, CommandInput, CommandList, CommandItem, CommandEmpty } from '@/components/ui/command';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ChevronsUpDown, XCircle } from 'lucide-react';
import axios from 'axios';
import { MainCategory } from '@/interface/material-categories.interface';
import { VendorInterface } from '@/interface/procurement/vendors.interface';
import { VENDOR_LIST } from '@/constants/vendors';

interface Props {
	onVendorSelectChange: (ids: number[]) => void;
	selectedVendorIds?: number[];
}

export default function RFQVendorSelection({ onVendorSelectChange, selectedVendorIds = [] }: Props) {
	const [searchText, setSearchText] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [selectedCategory, setSelectedCategory] = useState<string>('Select Category');
	const [categories, setCategories] = useState<MainCategory[]>([]);
	const [vendors, setVendors] = useState<VendorInterface[]>([]);
	const [selectedVendors, setSelectedVendors] = useState<number[]>([]);
	const [open, setOpen] = useState(false);

	useEffect(() => {
		setSelectedVendors(selectedVendorIds);
	}, [selectedVendorIds]);

	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearch(searchText);
		}, 500);
		return () => {
			clearTimeout(handler);
		};
	}, [searchText]);

	const fetchMainCategory = async () => {
		try {
			const { data } = await axios.get(route('material-categories'));
			if (data?.data) {
				setCategories(data.data);
			}
		} catch (error) {
			console.error('Error fetching categories:', error);
		}
	};

	const fetchVendors = async (categoryId?: string, searchKey?: string) => {
		try {
			const response = await axios.get(route('vendors.entries'), {
				params: {
					limit: '0-10',
					category: categoryId && categoryId !== 'Select Category' ? categoryId : undefined,
					search: searchKey || undefined,
				},
			});

			const vendorData: VendorInterface[] = (response?.data || []).map((v: any) => ({
				id: v.id,
				name: v.name,
				email: v.email,
				phone: v.phone,
				address: v.address,
				entity_material_categories: (v.entity_material_categories || []).map((c: any) => ({
					id: c.id,
					material_category_id: c.material_category_id,
					material_category_name: c.material_category_name,
					entity_id: c.entity_id,
				})),
			}));
			console.log('vendorData', response);
			setVendors(vendorData || []);
		} catch (error) {
			console.error('Error fetching vendors:', error);
		}
	};

	useEffect(() => {
		fetchMainCategory();
		fetchVendors();
	}, []);

	useEffect(() => {
		fetchVendors(selectedCategory, debouncedSearch);
	}, [selectedCategory, debouncedSearch]);

	const handleVendorSelect = (vendorId: number) => {
		setSelectedVendors(prev => {
			const updated = prev.includes(vendorId) ? prev.filter(id => id !== vendorId) : [...prev, vendorId];
			onVendorSelectChange(updated);
			return updated;
		});
	};
	const handleSelectAll = (checked: boolean) => {
		const updated = checked ? vendors.map(v => v.id) : [];
		setSelectedVendors(updated);
		onVendorSelectChange(updated);
	};

	const clearFilters = () => {
		setSearchText('');
		setSelectedCategory('Select Category');
		fetchVendors();
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>Select Vendor</CardTitle>
			</CardHeader>
			<CardContent>
				<div className='mb-4 grid grid-cols-12 gap-4'>
					<div className='col-span-6 flex flex-col'>
						<label className='mb-2 ml-1 text-xs font-semibold'>Search Vendor Name</label>
						<Input
							placeholder='e.g. Sharma Traders'
							value={searchText}
							onChange={e => setSearchText(e.target.value)}
						/>
					</div>

					<div className='col-span-4 flex flex-col'>
						<label className='mb-2 ml-1 text-xs font-semibold'>Select Category</label>
						<Popover open={open} onOpenChange={setOpen}>
							<PopoverTrigger asChild>
								<Button variant='outline' role='combobox' className='w-full justify-between'>
									{selectedCategory === 'Select Category'
										? 'Select Category'
										: categories.find(c => c.id.toString() === selectedCategory)?.name}
									<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
								</Button>
							</PopoverTrigger>
							<PopoverContent
								className='w-[--radix-popover-trigger-width] p-0'
								align='start'
								sideOffset={4}
							>
								<Command>
									<CommandInput placeholder='Search categories...' />
									<CommandList>
										<CommandEmpty>No results found.</CommandEmpty>
										{/*<CommandItem
											key="all"
											onSelect={() => {
												setSelectedCategory('Select Category');
												setOpen(false);
											}}
										>
											Select Category
										</CommandItem>*/}
										{categories.map(category => (
											<CommandItem
												key={category.id}
												onSelect={() => {
													setSelectedCategory(category.id.toString());
													setOpen(false);
												}}
											>
												{category.name}
											</CommandItem>
										))}
									</CommandList>
								</Command>
							</PopoverContent>
						</Popover>
					</div>

					<div className='col-span-2 mx-auto flex items-end'>
						<Button
							variant='ghost'
							size='sm'
							onClick={clearFilters}
							className='text-destructive hover:text-destructive'
						>
							<XCircle className='h-4 w-4' />
							Clear Filters
						</Button>
					</div>
				</div>

				<div className='overflow-hidden rounded-lg border'>
					{vendors.length === 0 ? (
						<div className='flex flex-col items-center justify-center py-12 text-center text-gray-500'>
							<p className='text-sm font-medium'>
								Please&nbsp;<span className='font-semibold text-gray-700 underline'>Search</span>&nbsp;
								or select a &nbsp;
								<span className='font-semibold text-gray-700 underline'>Category</span>&nbsp; to view
								vendors.
							</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow className='text-xs/6 font-bold uppercase'>
									<TableHead className='pl-8 font-semibold text-gray-700'>
										<Checkbox
											checked={
												selectedVendors.length > 0 && selectedVendors.length === vendors.length
											}
											onCheckedChange={handleSelectAll}
											aria-label='Select All Vendors'
										/>
									</TableHead>
									<TableHead className='pl-8 font-semibold text-gray-700'>Vendor Name</TableHead>
									<TableHead className='pl-8 font-semibold text-gray-700'>Phone</TableHead>
									<TableHead className='pl-8 font-semibold text-gray-700'>Email</TableHead>
									<TableHead className='pl-8 font-semibold text-gray-700'>Address</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{vendors.map(vendor => (
									<TableRow key={vendor?.id}>
										<TableCell className='pl-8 font-semibold text-gray-900'>
											{/* <Checkbox
												checked={selectedVendors.includes(vendor?.id)}
												onCheckedChange={() => handleVendorSelect(vendor?.id)}
												aria-label={`Select ${vendor?.name}`}
											/> */}
											<Checkbox
												checked={selectedVendors.includes(Number(vendor?.id))}
												onCheckedChange={() => handleVendorSelect(Number(vendor?.id))}
												aria-label={`Select ${vendor?.name}`}
											/>
										</TableCell>
										<TableCell className='pl-8 font-medium text-gray-900'>
											{vendor?.name ?? '-'}
										</TableCell>
										<TableCell className='pl-8 text-gray-900'>{vendor?.phone ?? '-'}</TableCell>
										<TableCell className='pl-8 text-gray-900'>{vendor?.email ?? '-'}</TableCell>
										<TableCell className='pl-8 text-gray-900'>{vendor?.address ?? '-'}</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
