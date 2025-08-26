import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { MATERIAL_CATEGORIES } from '@/constants/material-categories.constants';
import { FilterCombobox } from '@/components/material-master/drawer/FilterCombobox';
import { Button } from '@/components/ui';
import { AppPagination } from '@/components/A_shared/AppPagination';
import { StockDetailsDrawer } from '@/components/supply-chain/inventory/inventory-stocks/StockDetailsDrawer';
import DrawerWrapperRightXl from '@/components/A_shared/DrawerWrapperRightXl';
import { XCircle } from 'lucide-react';

export const BRANDS = [
	{ label: 'Havells', value: 'havells' },
	{ label: 'Anchor', value: 'anchor' },
	{ label: 'Finolex', value: 'finolex' },
	{ label: 'Tata', value: 'tata' },
	{ label: 'UltraTech', value: 'ultratech' },
	{ label: 'Other', value: 'other' },
];

export const WAREHOUSES = [
	{ label: 'Site Warehouse A', value: 'site-warehouse-a' },
	{ label: 'Site Warehouse B', value: 'site-warehouse-b' },
	{ label: 'Central Store', value: 'central-store' },
];

export const ITEM_TYPES = [
	{ label: 'Goods', value: 'goods' },
	{ label: 'Services', value: 'services' },
	{ label: 'Tools', value: 'tools' },
	{ label: 'Equipment', value: 'equipment' },
	{ label: 'Vehicles', value: 'vehicles' },
];

const MATERIALS = [
	{
		id: 1,
		itemCode: 'PC1000',
		name: 'Portland Cement - UltraTech',
		spec: 'General construction cement',
		inStock: 1000,
		mainCategory: 1,
		subCategory: 101,
		brand: 'ultratech',
		model: '',
		itemType: 'goods',
		balEstQty: 450,
		warehouse: 'Site Warehouse B',
		uom: 'Bags',
		currentStock: '100 kgs',
		availableStock: '50 kgs',
		reservedStock: '50 kgs',
		financial: '$19,800',
		status: 'In Stock',
	},
	{
		id: 2,
		itemCode: 'PC1001',
		name: 'TMT Bar 16mm - Tata',
		spec: 'Thermo-Mechanically Treated bars',
		inStock: 300,
		mainCategory: 2,
		subCategory: 201,
		brand: 'tata',
		model: '',
		itemType: 'goods',
		balEstQty: 123,
		warehouse: 'Site Warehouse A',
		uom: 'Nos',
		currentStock: '60 nos',
		availableStock: '50 nos',
		reservedStock: '10 nos',
		financial: '$3,800',
		status: 'In Stock',
	},
	{
		id: 3,
		itemCode: 'EC1000',
		name: 'Electrical Cable - Havells',
		spec: 'Copper Armoured',
		inStock: 500,
		mainCategory: 3,
		subCategory: 301,
		brand: 'havells',
		model: 'Elite',
		itemType: 'goods',
		balEstQty: 300,
		warehouse: 'Central Store',
		uom: 'Meters',
		currentStock: '600 mts',
		availableStock: '50 mts',
		reservedStock: '10 mts',
		financial: '$1,800',
		status: 'Low Stock',
	},
];

const PAGE_SIZE = 2;

export default function StockListTable() {
	const [search, setSearch] = useState('');
	const [warehouse, setWarehouse] = useState<string>('');
	const [mainCategory, setMainCategory] = useState<string>('');
	const [subCategory, setSubCategory] = useState<string>('');
	const [brand, setBrand] = useState<string>('');
	const [itemType, setItemType] = useState<string>('');
	const [page, setPage] = useState(1);
	const [openDrawer, setOpenDrawer] = useState(false);

	const mainCategoryOptions = MATERIAL_CATEGORIES.mainCategories.map(cat => ({
		label: cat.title,
		value: String(cat.id),
	}));

	const subCategoryOptions = useMemo(() => {
		if (!mainCategory) {
			return MATERIAL_CATEGORIES.mainCategories.flatMap(cat =>
				cat.subCategories.map(sub => ({
					label: sub.title,
					value: String(sub.id),
				}))
			);
		}
		const found = MATERIAL_CATEGORIES.mainCategories.find(cat => String(cat.id) === mainCategory);
		return found
			? found.subCategories.map(sub => ({
					label: sub.title,
					value: String(sub.id),
				}))
			: [];
	}, [mainCategory]);

	const filteredData = useMemo(() => {
		return MATERIALS.filter(item => {
			const matchesSearch =
				item.name.toLowerCase().includes(search.toLowerCase()) ||
				item.spec.toLowerCase().includes(search.toLowerCase());
			const matchesMainCat = !mainCategory || String(item.mainCategory) === mainCategory;
			const matchesSubCat = !subCategory || String(item.subCategory) === subCategory;
			const matchesWarehouse = !warehouse || item.warehouse === warehouse;
			const matchesBrand = !brand || item.brand === brand;
			const matchesItemType = !itemType || item.itemType === itemType;
			return (
				matchesSearch && matchesMainCat && matchesSubCat && matchesWarehouse && matchesBrand && matchesItemType
			);
		});
	}, [search, mainCategory, subCategory, warehouse, brand, itemType]);

	const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
	const pageData = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return filteredData.slice(start, start + PAGE_SIZE);
	}, [filteredData, page]);

	const handleClearFilters = () => {
		setMainCategory('');
		setSubCategory('');
		setWarehouse('');
		setBrand('');
		setItemType('');
		setSearch('');
	};

	useEffect(() => {
		setPage(1);
	}, [search, mainCategory, subCategory, warehouse, brand, itemType]);

	return (
		<div className='mt-3 flex w-full flex-col'>
			<div className='space-y-3'>
				<div className='rounded-lg border bg-white px-4 py-4'>
					<div className='grid grid-cols-1 gap-2 pb-4 md:grid-cols-4'>
						<FilterCombobox
							label='Main Category'
							options={mainCategoryOptions}
							value={mainCategory}
							onChange={setMainCategory}
						/>
						<FilterCombobox
							label='Sub Category'
							options={subCategoryOptions}
							value={subCategory}
							onChange={setSubCategory}
						/>
						<FilterCombobox label='Brand' options={BRANDS} value={brand} onChange={setBrand} />
						<FilterCombobox
							label='Item Type'
							options={ITEM_TYPES}
							value={itemType}
							onChange={setItemType}
						/>
					</div>

					<div className='grid grid-cols-12 gap-4'>
						<div className='col-span-7 mt-1'>
							<label className='filter-label'>Search Materials</label>
							<Input
								value={search}
								onChange={e => setSearch(e.target.value)}
								placeholder='Search material to add'
								className='mt-1 w-full'
							/>
						</div>
						<div className='col-span-3'>
							<FilterCombobox
								label='Warehouse'
								options={WAREHOUSES}
								value={warehouse}
								onChange={setWarehouse}
							/>
						</div>
						<div className='col-span-2 m-auto w-full pt-5'>
							<Button
								variant='ghost'
								size='sm'
								className='text-destructive hover:text-destructive'
								onClick={handleClearFilters}
							>
								<XCircle className='h-4 w-4' />
								Clear Filters
							</Button>
						</div>
					</div>
				</div>

				<div className='flex-1 overflow-auto'>
					<div className='overflow-hidden rounded-lg border'>
						<Table className='rounded-lg bg-white'>
							<TableHeader className={'bg-white'}>
								<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
									<TableHead className='table-head'>Item Code</TableHead>
									<TableHead className='table-head'>Item Name</TableHead>
									<TableHead className='table-head'>Brand</TableHead>
									<TableHead className='table-head'>Model</TableHead>
									<TableHead className='table-head'>Current Stock</TableHead>
									<TableHead className='table-head'>Available Qty</TableHead>
									<TableHead className='table-head'>Reserved Qty</TableHead>
									<TableHead className='table-head'>Specification</TableHead>
									<TableHead className='table-head'>Financial</TableHead>
									<TableHead className='table-head'>Warehouse</TableHead>
									<TableHead className='table-head'>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{MATERIALS.map(mat => (
									<TableRow key={mat.id} className={'divide-cell'}>
										<TableCell
											className='cursor-pointer pl-4 font-medium text-gray-900 underline'
											onClick={() => setOpenDrawer(true)}
										>
											{mat.itemCode}
										</TableCell>
										<TableCell className='cursor-pointer pl-4 font-medium text-gray-900'>
											{mat.name}
										</TableCell>
										<TableCell className='table-cell'>
											{BRANDS.find(br => br.value === mat.brand)?.label || '-'}
										</TableCell>
										<TableCell className='table-cell'>{mat.model || '-'}</TableCell>
										<TableCell className='table-cell'>{mat.currentStock}</TableCell>
										<TableCell className='table-cell'>{mat.availableStock}</TableCell>
										<TableCell className='table-cell'>{mat.reservedStock}</TableCell>
										<TableCell className='table-cell'>{mat.spec || '-'}</TableCell>
										<TableCell className='table-cell'>{mat.financial || '-'}</TableCell>
										<TableCell className='table-cell'>{mat.warehouse}</TableCell>
										<TableCell className='table-cell'>{mat.status}</TableCell>
									</TableRow>
								))}
								{MATERIALS.length === 0 && (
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

			<DrawerWrapperRightXl
				open={openDrawer}
				setOpen={setOpenDrawer}
				title='Stock Details'
				children={<StockDetailsDrawer />}
			/>
		</div>
	);
}
