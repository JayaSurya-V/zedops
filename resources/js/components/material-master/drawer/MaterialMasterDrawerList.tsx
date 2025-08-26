import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Input, Button } from '@/components/ui';
import { FilterCombobox } from './FilterCombobox';
import { MaterialMasterDrawerTable } from './MaterialMasterDrawerTable';
import { CheckIcon, Plus, RefreshCcw, XCircle } from 'lucide-react';
import { AppPagination } from '@/components/A_shared/AppPagination';
import { MainCategory } from '@/interface/material-categories.interface';
import { BrandInterface } from '@/interface/brand.interface';
import axios from 'axios';

const PAGE_SIZE = 4;

type Props = {
	onConfirm?: (selectedItems: any[], selectedIds: number[]) => void;
	onSelectionChange?: (selectedItems: any[], selectedIds: number[]) => void;
	initialSelectedIds?: number[];
};

export default function MaterialMasterDrawerList({ onConfirm, onSelectionChange, initialSelectedIds = [] }: Props) {
	const [search, setSearch] = useState('');
	const [searchDebounced, setSearchDebounced] = useState(search);

	const [mainCategory, setMainCategory] = useState<string>('');
	const [subCategory, setSubCategory] = useState<string>('');
	const [brand, setBrand] = useState<string>('');
	const [itemType, setItemType] = useState<string>('');

	const [mainCategoryList, setMainCategoryList] = useState<MainCategory[]>([]);
	const [brandList, setBrandList] = useState<BrandInterface[]>([]);
	const [materialsRaw, setMaterialsRaw] = useState<any[]>([]);

	const [selected, setSelected] = useState<number[]>(initialSelectedIds);
	const [selectedItems, setSelectedItems] = useState<any[]>([]);

	const [page, setPage] = useState(1);
	const [loading, setLoading] = useState({
		categories: false,
		brands: false,
		materials: false,
	});

	const mainCategoryOptions = useMemo(
		() => [{ label: 'All', value: '' }, ...mainCategoryList.map(mc => ({ label: mc.name, value: String(mc.id) }))],
		[mainCategoryList]
	);

	const subCategoryOptions = useMemo(() => {
		const allSubs = mainCategoryList
			.flatMap(mc => mc.sub_categories ?? [])
			.map(sc => ({ label: sc.name, value: String(sc.id) }));

		if (!mainCategory) return [{ label: 'All', value: '' }, ...allSubs];

		const found = mainCategoryList.find(mc => String(mc.id) === mainCategory);
		const subs = (found?.sub_categories ?? []).map(sc => ({
			label: sc.name,
			value: String(sc.id),
		}));

		return [{ label: 'All', value: '' }, ...subs];
	}, [mainCategory, mainCategoryList]);

	const brandOptions = useMemo(
		() => [{ label: 'All', value: '' }, ...brandList.map(b => ({ label: b.name, value: String(b.id) }))],
		[brandList]
	);

	const fetchCategories = useCallback(async () => {
		setLoading(s => ({ ...s, categories: true }));
		try {
			const res = await axios.get(route('material-categories'));
			setMainCategoryList(res.data?.data ?? []);
		} finally {
			setLoading(s => ({ ...s, categories: false }));
		}
	}, []);

	const fetchBrands = useCallback(async () => {
		setLoading(s => ({ ...s, brands: true }));
		try {
			const res = await axios.get(route('brands'));
			if (res.data?.status) setBrandList(res.data.data ?? []);
		} finally {
			setLoading(s => ({ ...s, brands: false }));
		}
	}, []);

	const fetchMaterials = useCallback(async () => {
		setLoading(s => ({ ...s, materials: true }));
		try {
			const params: Record<string, string | number> = {};
			if (mainCategory) params.main_category = Number(mainCategory);
			if (subCategory) params.sub_category = Number(subCategory);
			if (itemType) params.item_type = itemType;
			if (brand) params.brand = Number(brand);

			const res = await axios.get(route('material-master.list'), { params });
			const data = res.data?.data ?? [];
			setMaterialsRaw(data);

			if (selected.length) {
				const map = new Map<number, any>(data.map((i: any) => [i.id, i]));
				setSelectedItems(prev =>
					selected.map(id => map.get(id) ?? prev.find(p => p.id === id)).filter(Boolean)
				);
			}
		} catch (e) {
			console.error('Failed to fetch materials', e);
		} finally {
			setLoading(s => ({ ...s, materials: false }));
		}
	}, [mainCategory, subCategory, itemType, brand, selected]);

	useEffect(() => {
		fetchCategories();
		fetchBrands();
	}, [fetchCategories, fetchBrands]);

	useEffect(() => {
		fetchMaterials();
	}, [fetchMaterials]);

	useEffect(() => {
		const id = setTimeout(() => setSearchDebounced(search), 300);
		return () => clearTimeout(id);
	}, [search]);

	useEffect(() => {
		setPage(1);
	}, [searchDebounced, mainCategory, subCategory, brand, itemType]);

	const filteredData = useMemo(() => {
		const q = searchDebounced.trim().toLowerCase();
		if (!q) return materialsRaw;

		return materialsRaw.filter(item =>
			[item.itemCode, item.name, item.spec].some(v => v?.toLowerCase().includes(q))
		);
	}, [materialsRaw, searchDebounced]);

	const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
	const pageData = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return filteredData.slice(start, start + PAGE_SIZE);
	}, [filteredData, page]);

	const emitSelectionChange = useCallback(
		(nextItems: any[], nextIds: number[]) => {
			if (onSelectionChange) onSelectionChange(nextItems, nextIds);
		},
		[onSelectionChange]
	);

	const handleCheckAll = () => {
		const allChecked = pageData.length > 0 && pageData.every(item => selected.includes(item.id));
		const pageIds = pageData.map(item => item.id);

		if (allChecked) {
			const nextIds = selected.filter(id => !pageIds.includes(id));
			const nextItems = selectedItems.filter(item => !pageIds.includes(item.id));
			setSelected(nextIds);
			setSelectedItems(nextItems);
			emitSelectionChange(nextItems, nextIds);
		} else {
			const nextIds = Array.from(new Set([...selected, ...pageIds]));
			const toAdd = pageData.filter(item => !selectedItems.some(sel => sel.id === item.id));
			const nextItems = [...selectedItems, ...toAdd];
			setSelected(nextIds);
			setSelectedItems(nextItems);
			emitSelectionChange(nextItems, nextIds);
		}
	};

	const handleCheckOne = (id: number) => {
		if (selected.includes(id)) {
			const nextIds = selected.filter(i => i !== id);
			const nextItems = selectedItems.filter(item => item.id !== id);
			setSelected(nextIds);
			setSelectedItems(nextItems);
			emitSelectionChange(nextItems, nextIds);
		} else {
			const nextIds = [...selected, id];
			const obj = pageData.find(item => item.id === id) || materialsRaw.find(item => item.id === id);
			const nextItems = obj ? [...selectedItems, obj] : selectedItems;
			setSelected(nextIds);
			setSelectedItems(nextItems);
			emitSelectionChange(nextItems, nextIds);
		}
	};

	const handleClearFilters = () => {
		setMainCategory('');
		setSubCategory('');
		setBrand('');
		setItemType('');
		setSearch('');
	};

	return (
		<div className='flex w-full flex-col space-y-2 p-3'>
			<div className='rounded-lg border bg-white px-4 pb-4 pt-2'>
				<div className='grid grid-cols-1 gap-2 md:grid-cols-12'>
					<div className='col-span-3 mt-1'>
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
							label='Main Category'
							options={mainCategoryOptions}
							value={mainCategory}
							onChange={val => {
								setMainCategory(val);
								setSubCategory('');
							}}
						/>
					</div>

					<div className='col-span-3'>
						<FilterCombobox
							label='Sub Category'
							options={subCategoryOptions}
							value={subCategory}
							onChange={setSubCategory}
						/>
					</div>

					<div className='col-span-2'>
						<FilterCombobox label='Brand' options={brandOptions} value={brand} onChange={setBrand} />
					</div>

					<div className='col-span-1 m-auto pt-6'>
						<Button
							variant='ghost'
							size='sm'
							className='text-destructive hover:text-destructive'
							onClick={handleClearFilters}
							disabled={loading.categories || loading.brands || loading.materials}
						>
							<XCircle className='h-4 w-4' />
							Clear
						</Button>
					</div>
				</div>
			</div>

			<div className='flex flex-1 flex-col rounded-lg border bg-white px-4 py-4'>
				<div className='mb-2 flex'>
					<div className='flex'>
						<div>
							<div className='ml-2 font-semibold text-gray-700'>All Materials</div>
							<div className='ml-2 text-sm text-gray-700'>
								Select materials that need to be added to the material request
							</div>
						</div>
						<RefreshCcw
							className={`m-auto ml-5 size-4 cursor-pointer ${loading.materials ? 'animate-spin' : ''}`}
							onClick={fetchMaterials}
						/>
					</div>

					<div className='my-auto mb-4 ml-auto space-x-2'>
						<Button variant='link' onClick={() => window.open(route('material-master.create'), '_blank')}>
							<Plus /> New Materials
						</Button>
						<Button
							variant='default'
							onClick={() => {
								onConfirm?.(selectedItems, selected);
							}}
						>
							<CheckIcon /> Confirm Selection
						</Button>
					</div>
				</div>

				<div className='flex-1 overflow-auto'>
					<MaterialMasterDrawerTable
						data={pageData}
						selected={selected}
						onSelectAll={handleCheckAll}
						onSelectOne={handleCheckOne}
					/>

					<div className='mt-4'>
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
