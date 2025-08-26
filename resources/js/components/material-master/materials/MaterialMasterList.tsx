import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Input } from '@/components/ui';
import { ChevronDown, Plus, XCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MaterialCategory, MainCategory, SubCategory } from '@/interface/material-categories.interface';
import { router } from '@inertiajs/react';
import { MaterialMasterItemInterface } from '@/interface/material-item.interface';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import MMBulkUploadForm from '@/components/material-master/materials/MMBulkUploadForm';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { MaterialItemTable } from '@/components/material-master/materials/MaterialItemTable';
import { AppPagination } from '@/components/A_shared/AppPagination';
import { BrandInterface, BrandResponseInterface } from '@/interface/brand.interface';
import axios from 'axios';
import { Toast } from '@/utils/toast';
import { ITEM_TYPES } from '@/constants/item-types.constants';

const PAGE_SIZE = 3;
const DEBOUNCE_MS = 300;

interface MaterialMasterListProps {
	mainCategories: MaterialCategory;
	materials?: MaterialMasterItemInterface[] | null; // optional initial list
}

const initialFilters = {
	main_category: 'all',
	sub_category: 'all',
	item_type: 'all',
	brand: 'all',
};

export const MaterialMasterList: React.FC<MaterialMasterListProps> = ({ mainCategories, materials }) => {
	// ---------- data ----------
	const [materialItems, setMaterialItems] = useState<MaterialMasterItemInterface[]>(
		Array.isArray(materials) ? materials : []
	);
	const [mainCategoryList, setMainCategoryList] = useState<MainCategory[]>(
		(mainCategories?.data as unknown as MainCategory[]) ?? []
	);
	const [brandList, setBrandList] = useState<BrandInterface[]>([]);

	// ---------- filters + search ----------
	const [filters, setFilters] = useState(initialFilters);
	const [search, setSearch] = useState(''); // live input
	const [searchDebounced, setSearchDebounced] = useState(''); // debounced value

	// ---------- ui ----------
	const [page, setPage] = useState(1);
	const [openMMBulkUploadForm, setOpenMMBulkUploadForm] = useState(false);
	const [loading, setLoading] = useState({
		brands: false,
		categories: false,
		materials: false,
	});

	// ---------- fetch reference data ----------
	const fetchBrands = useCallback(async () => {
		setLoading(p => ({ ...p, brands: true }));
		try {
			const response = await axios.get<BrandResponseInterface>(route('brands'));
			if (response.data?.status) setBrandList(response.data.data ?? []);
		} catch {
			Toast.error('Failed to fetch brands.');
		} finally {
			setLoading(p => ({ ...p, brands: false }));
		}
	}, []);

	const fetchMainCategories = useCallback(async () => {
		if (mainCategoryList?.length) return; // already have from props
		setLoading(p => ({ ...p, categories: true }));
		try {
			const response = await axios.get(route('material-categories'));
			const data = (response.data?.data ?? []) as MainCategory[];
			setMainCategoryList(data);
		} catch {
			Toast.error('Failed to fetch categories.');
		} finally {
			setLoading(p => ({ ...p, categories: false }));
		}
	}, [mainCategoryList?.length]);

	useEffect(() => {
		fetchBrands();
		fetchMainCategories();
	}, [fetchBrands, fetchMainCategories]);

	// ---------- derived subcategories ----------
	const derivedSubCategories: SubCategory[] = useMemo(() => {
		if (filters.main_category === 'all') return [];
		const mc = mainCategoryList.find(m => String(m.id) === filters.main_category);
		return mc?.sub_categories ?? [];
	}, [filters.main_category, mainCategoryList]);

	// ---------- debounce search ----------
	useEffect(() => {
		const id = setTimeout(() => setSearchDebounced(search), DEBOUNCE_MS);
		return () => clearTimeout(id);
	}, [search]);

	// ---------- build query & fetch materials (API) ----------
	const buildQuery = useCallback(() => {
		const q: Record<string, number | string> = {};
		if (filters.main_category !== 'all') q.main_category = Number(filters.main_category);
		if (filters.sub_category !== 'all') q.sub_category = Number(filters.sub_category);
		if (filters.item_type !== 'all') q.item_type = filters.item_type;
		if (filters.brand !== 'all') q.brand = Number(filters.brand);
		if (searchDebounced.trim()) q.search = searchDebounced.trim(); // <- SEARCH sent to API
		return q;
	}, [filters, searchDebounced]);

	const fetchMaterials = useCallback(async () => {
		setLoading(p => ({ ...p, materials: true }));
		try {
			const params = buildQuery();
			const res = await axios.get(route('material-master.list'), { params });
			const list = (res.data?.data ?? []) as MaterialMasterItemInterface[];
			setMaterialItems(list);
		} catch (e) {
			console.error('Failed to fetch materials', e);
			Toast.error('Failed to fetch material items.');
		} finally {
			setLoading(p => ({ ...p, materials: false }));
		}
	}, [buildQuery]);

	// Refetch when: non-search filters change (immediate) OR searchDebounced changes (debounced)
	useEffect(() => {
		fetchMaterials();
		setPage(1); // reset page whenever query changes
	}, [
		fetchMaterials,
		filters.main_category,
		filters.sub_category,
		filters.item_type,
		filters.brand,
		searchDebounced, // debounced search only
	]);

	// ---------- pagination (client-side over server-filtered list) ----------
	const totalPages = Math.max(1, Math.ceil((materialItems?.length ?? 0) / PAGE_SIZE));
	useEffect(() => {
		if (page > totalPages) setPage(totalPages);
	}, [page, totalPages]);

	const startIndex = (page - 1) * PAGE_SIZE;
	const paginatedData = useMemo(() => {
		const list = Array.isArray(materialItems) ? materialItems : [];
		const start = Math.max(0, startIndex);
		const end = Math.min(list.length, start + PAGE_SIZE);
		return list.slice(start, end);
	}, [materialItems, startIndex]);

	// ---------- actions ----------
	const clearFilters = () => {
		setFilters(initialFilters);
		setSearch('');
	};

	return (
		<>
			<div className='mt-3 rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-3'>
						<div className='text-base font-bold'>Material Items</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>
							Here you can view material items and their details.
						</div>
					</div>

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant='default' className='float-right my-auto'>
								<Plus />
								Add New Material
								<ChevronDown size={16} />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent className='w-trigger-width'>
							<DropdownMenuItem onClick={() => router.visit(route('material-master.create'))}>
								Add Manually
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => setOpenMMBulkUploadForm(true)}>
								Bulk Upload (CSV)
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>

				<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden'>
					<div className='rounded-lg border bg-white px-4 py-4'>
						<div className='grid grid-cols-1 gap-3 px-1 md:grid-cols-12'>
							{/* Search (debounced, API-backed) */}
							<div className='col-span-3 flex flex-col'>
								<label className='filter-label' htmlFor='search'>
									Search
								</label>
								<Input
									id='search'
									placeholder='Item code or name'
									value={search}
									onChange={e => setSearch(e.target.value)}
								/>
							</div>

							{/* Main Category */}
							<div className='col-span-2 flex flex-col'>
								<label className='filter-label' htmlFor='main-category'>
									Main Category
								</label>
								<Select
									value={filters.main_category}
									onValueChange={val =>
										setFilters(f => ({ ...f, main_category: val, sub_category: 'all' }))
									}
									disabled={loading.categories}
								>
									<SelectTrigger id='main-category' className='w-full'>
										<SelectValue placeholder='Select main category' />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value='all'>All</SelectItem>
										{mainCategoryList.map(cat => (
											<SelectItem key={cat.id} value={String(cat.id)}>
												{cat.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Sub Category */}
							<div className='col-span-2 flex flex-col'>
								<label className='filter-label' htmlFor='sub-category'>
									Sub Category
								</label>
								<Select
									value={filters.sub_category}
									onValueChange={val => setFilters(f => ({ ...f, sub_category: val }))}
									disabled={filters.main_category === 'all' || loading.categories}
								>
									<SelectTrigger id='sub-category' className='w-full'>
										<SelectValue placeholder='Select sub category' />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value='all'>All</SelectItem>
										{derivedSubCategories.map(sc => (
											<SelectItem key={sc.id} value={String(sc.id)}>
												{sc.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Item Type */}
							<div className='col-span-2 flex flex-col'>
								<label className='filter-label' htmlFor='item-type'>
									Item Type
								</label>
								<Select
									value={filters.item_type}
									onValueChange={val => setFilters(f => ({ ...f, item_type: val }))}
								>
									<SelectTrigger id='item-type' className='w-full'>
										<SelectValue placeholder='Select item type' />
									</SelectTrigger>
									<SelectContent>
										{ITEM_TYPES.map(t => (
											<SelectItem key={t.value} value={t.value}>
												{t.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Brand */}
							<div className='col-span-2 flex flex-col'>
								<label className='filter-label' htmlFor='brand'>
									Brand
								</label>
								<Select
									value={filters.brand}
									onValueChange={val => setFilters(f => ({ ...f, brand: val }))}
									disabled={loading.brands}
								>
									<SelectTrigger id='brand' className='w-full'>
										<SelectValue placeholder='Select brand' />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value='all'>All</SelectItem>
										{brandList.map(b => (
											<SelectItem key={b.id} value={String(b.id)}>
												{b.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Clear */}
							<div className='col-span-1 m-auto pt-6'>
								<Button
									variant='ghost'
									size='sm'
									className='text-destructive hover:text-destructive'
									onClick={clearFilters}
									disabled={loading.materials || loading.categories || loading.brands}
								>
									<XCircle className='h-4 w-4' />
									Clear
								</Button>
							</div>
						</div>
					</div>
				</div>

				{/* Table */}
				<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
					<MaterialItemTable paginatedData={paginatedData} />
				</div>

				{/* Pagination */}
				<div className='mt-3 overflow-hidden rounded-lg border bg-white p-3'>
					<AppPagination
						page={page}
						totalPages={totalPages}
						onPageChange={setPage}
						showRange={`Showing ${paginatedData.length ? startIndex + 1 : 0}-${startIndex + paginatedData.length} of ${materialItems.length}`}
					/>
				</div>
			</div>

			<DrawerWrapperRight
				open={openMMBulkUploadForm}
				setOpen={setOpenMMBulkUploadForm}
				title='Bulk Upload Material'
			>
				<MMBulkUploadForm />
			</DrawerWrapperRight>
		</>
	);
};
