import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import axios from 'axios';
import { Plus, RefreshCcw } from 'lucide-react';
import { AddBrandDialog } from '@/components/A_shared/tools/AddBrandDialog';
import { Toast } from '@/utils/toast';
import { MainCategory, SubCategory } from '@/interface/material-categories.interface';
import { BrandInterface, BrandResponseInterface } from '@/interface/brand.interface';
import { router } from '@inertiajs/react';
import { MaterialMasterItemInterface } from '@/interface/material-item.interface';
import { ITEM_TYPES } from '@/constants/item-types.constants';
import BackButton from '@/components/A_shared/BackButton';
import MMBulkUploadForm from '@/components/material-master/materials/MMBulkUploadForm';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import FormSectionHeader from '@/components/A_shared/FormSectionHeader';
import FormActionButtons from '@/components/A_shared/FormActionButtons';

interface UOMInterface {
	id: number;
	name: string;
	abbreviation: string;
}

interface UOMResponseInterface {
	status: boolean;
	uom: UOMInterface[];
}

const DIMENSION_TYPES = [
	{ label: 'mm', value: 'mm' },
	{ label: 'cm', value: 'cm' },
	{ label: 'in', value: 'in' },
	{ label: 'm', value: 'm' },
];

const WEIGHT_UNITS = [
	{ label: 'kg', value: 'kg' },
	{ label: 'lbs', value: 'lbs' },
	{ label: 'g', value: 'g' },
];

const SIZE_UNITS = [
	{ label: 'inch', value: 'inch' },
	{ label: 'mm', value: 'mm' },
];

const COUNTRY_LIST = [
	{ label: 'India', value: 'IN' },
	{ label: 'United States', value: 'US' },
	{ label: 'China', value: 'CN' },
	{ label: 'Germany', value: 'DE' },
];

const CURRENCY_LIST = [
	{ label: 'INR', value: '1' },
	{ label: 'USD', value: '2' },
	{ label: 'EUR', value: '3' },
];

function toNumberOrNull(v: string) {
	if (v === '' || v == null) return null;
	const n = Number(v);
	return Number.isFinite(n) ? n : null;
}

type InventoryAccountOption = { label: string; value: string };

type FormState = {
	item_code: string;
	main_category_id: string;
	sub_category_id: string;
	item_type: string;
	name: string;
	brand_id: string;
	model: string;
	uom_id: string;
	description: string;

	inventory_account_id: string;
	opening_stock_qty: string;
	unit_price: string;
	currency_id: string;

	dimension_unit: string;
	dimension_length: string;
	dimension_width: string;
	dimension_height: string;

	weight: string;
	weight_unit: string;

	color: string;
	size: string;
	size_unit: string;

	packaging_details: string;
	specification_desc: string;
	country: string;
	storage_details: string;
};

const INITIAL_FORM: FormState = {
	item_code: '',
	main_category_id: '',
	sub_category_id: '',
	item_type: '',
	name: '',
	brand_id: '',
	model: '',
	uom_id: '',
	description: '',

	inventory_account_id: '',
	opening_stock_qty: '',
	unit_price: '',
	currency_id: '',

	dimension_unit: '',
	dimension_length: '',
	dimension_width: '',
	dimension_height: '',

	weight: '',
	weight_unit: '',

	color: '',
	size: '',
	size_unit: '',

	packaging_details: '',
	specification_desc: '',
	country: '',
	storage_details: '',
};

interface Props {
	isEditMode?: boolean;
	material?: MaterialMasterItemInterface | null;
}

export default function CreateEditMaterialMasterForm({ isEditMode = false, material }: Props) {
	const [openMMBulkUploadForm, setOpenMMBulkUploadForm] = useState(false);

	const [inventoryAccounts] = useState<InventoryAccountOption[]>([
		{ label: 'Stock', value: '1' },
		{ label: 'Asset', value: '2' },
		{ label: 'Capital', value: '3' },
	]);

	const [form, setForm] = useState<FormState>(INITIAL_FORM);

	useEffect(() => {
		if (isEditMode && material) {
			setForm(materialToForm(material));
		}
	}, [isEditMode, material]);

	const toStr = (v: string | number | null | undefined) => (v == null ? '' : String(v));

	const materialToForm = (m: MaterialMasterItemInterface): FormState => ({
		item_code: toStr(m.item_code),
		main_category_id: toStr(m.main_category_id),
		sub_category_id: toStr(m.sub_category_id),
		item_type: toStr(m.item_type),
		name: toStr(m.name),
		brand_id: toStr(m.brand_id),
		model: toStr(m.model),
		uom_id: toStr(m.uom_id),
		description: toStr(m.description),

		inventory_account_id: toStr(m.inventory_account_id),
		opening_stock_qty: toStr(m.opening_stock_qty),
		unit_price: toStr(m.unit_price),
		currency_id: toStr(m.currency_id),

		dimension_unit: toStr(m.dimension_unit),
		dimension_length: toStr(m.dimension_length),
		dimension_width: toStr(m.dimension_width),
		dimension_height: toStr(m.dimension_height),

		weight: toStr(m.weight),
		weight_unit: toStr(m.weight_unit),

		color: toStr(m.color),
		size: toStr(m.size),
		size_unit: toStr(m.size_unit),

		packaging_details: toStr(m.packaging_details),
		specification_desc: toStr(m.specification_desc),
		country: toStr(m.country),
		storage_details: toStr(m.storage_details),
	});

	const [mainCategories, setMainCategories] = useState<MainCategory[]>([]);
	const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
	const [brands, setBrands] = useState<BrandInterface[]>([]);
	const [uoms, setUoms] = useState<UOMInterface[]>([]);

	const [loading, setLoading] = useState({
		brands: false,
		categories: false,
		uoms: false,
		submitting: false,
	});

	const canPickSubCategory = useMemo(() => !!form.main_category_id, [form.main_category_id]);

	const setField = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
		setForm(prev => ({ ...prev, [key]: value }));
	}, []);

	const resetSubCategoryOnMainChange = useCallback(
		(mainId: string) => {
			setField('main_category_id', mainId);
			setField('sub_category_id', '');
			const main = mainCategories.find(m => m.id === Number(mainId));
			setSubCategories(main?.sub_categories ?? []);
		},
		[mainCategories, setField]
	);

	const fetchBrands = useCallback(async () => {
		setLoading(prev => ({ ...prev, brands: true }));
		try {
			const response = await axios.get<BrandResponseInterface>(route('brands'));
			if (response.data?.status) {
				setBrands(response.data.data ?? []);
			}
		} catch (error) {
			Toast.error('Failed to fetch brands.');
		} finally {
			setLoading(prev => ({ ...prev, brands: false }));
		}
	}, []);

	const fetchUOM = useCallback(async () => {
		setLoading(prev => ({ ...prev, uoms: true }));
		try {
			const response = await axios.get<UOMResponseInterface>(route('settings.all-uom'));
			if (response.data?.status) {
				setUoms(response.data.uom ?? []);
			}
		} catch (error) {
			Toast.error('Failed to fetch UOMs.');
		} finally {
			setLoading(prev => ({ ...prev, uoms: false }));
		}
	}, []);

	const fetchMainCategories = useCallback(async () => {
		setLoading(prev => ({ ...prev, categories: true }));
		try {
			const response = await axios.get(route('material-categories'));
			const data = (response.data?.data ?? []) as MainCategory[];
			setMainCategories(data);

			if (form.main_category_id) {
				const main = data.find(mc => mc.id === Number(form.main_category_id));
				setSubCategories(main?.sub_categories ?? []);
			}
		} catch (err) {
			Toast.error('Failed to fetch categories.');
		} finally {
			setLoading(prev => ({ ...prev, categories: false }));
		}
	}, [form.main_category_id]);

	useEffect(() => {
		fetchBrands();
		fetchUOM();
		fetchMainCategories();
	}, []);

	useEffect(() => {
		if (!form.main_category_id) {
			setSubCategories([]);
			setField('sub_category_id', '');
		}
	}, [form.main_category_id, setField]);

	useEffect(() => {
		if (form.main_category_id && mainCategories.length) {
			const main = mainCategories.find(mc => mc.id === Number(form.main_category_id));
			setSubCategories(main?.sub_categories ?? []);
		}
	}, [form.main_category_id, mainCategories]);

	const storeMaterials = (payload: any) => {
		router.post(route('material-master.store'), payload, {
			onSuccess: () => {
				Toast.success('Item created successfully!');
				router.visit(route('material-list'));
				setForm(INITIAL_FORM);
				setSubCategories([]);
			},
			onError: errors => {
				Toast.error(Object.values(errors)[0]);
				console.error(errors);
			},
		});
	};

	const handleSubmit = useCallback(
		async (e?: React.FormEvent) => {
			e?.preventDefault();

			if (isEditMode) {
				const payload = {
					main_category_id: form.main_category_id || null,
					sub_category_id: form.sub_category_id || null,
					item_type: form.item_type || null,
					name: form.name || '',
					brand_id: form.brand_id,
					model: form.model || '',
					uom_id: form.uom_id || null,
					description: form.description || '',
					inventory_account_id: form.inventory_account_id || null,
					opening_stock_qty: form.opening_stock_qty,
					unit_price: form.unit_price,
					currency_id: form.currency_id || null,
					dimension_length: form.dimension_length,
					dimension_width: form.dimension_width,
					dimension_height: form.dimension_height,
					dimension_unit: form.dimension_unit || null,
					weight: form.weight,
					weight_unit: form.weight_unit || null,
					color: form.color || null,
					size: form.size,
					size_unit: form.size_unit || null,
					packaging_details: form.packaging_details || null,
					specification_desc: form.specification_desc || null,
					country: form.country || null,
					storage_details: form.storage_details || null,
				};
				setLoading(prev => ({ ...prev, submitting: true }));
				try {
					if (!isEditMode) {
						storeMaterials(payload);
					} else {
						const res = await axios.put(route('material-master.update', { id: material?.id }), payload);
						router.put(route('material-master.update', { id: material?.id }), payload);
						Toast.success('Item updated successfully!');
						router.visit(route('material-list'));
						setForm(INITIAL_FORM);
						setSubCategories([]);
					}
				} catch (err) {
					console.error(err);
					Toast.error('Failed to create item. Please try again.');
				} finally {
					setLoading(prev => ({ ...prev, submitting: false }));
				}
			} else {
				const payload = {
					item_code: form.item_code || null,
					main_category_id: form.main_category_id || null,
					sub_category_id: form.sub_category_id || null,
					item_type: form.item_type || null,
					name: form.name || '',
					brand_id: form.brand_id,
					model: form.model || '',
					uom_id: form.uom_id || null,
					description: form.description || '',
					inventory_account_id: form.inventory_account_id || null,
					opening_stock_qty: form.opening_stock_qty,
					unit_price: form.unit_price,
					currency_id: form.currency_id || null,
					dimension_length: form.dimension_length,
					dimension_width: form.dimension_width,
					dimension_height: form.dimension_height,
					dimension_unit: form.dimension_unit || null,
					weight: form.weight,
					weight_unit: form.weight_unit || null,
					color: form.color || null,
					size: form.size,
					size_unit: form.size_unit || null,
					packaging_details: form.packaging_details || null,
					specification_desc: form.specification_desc || null,
					country: form.country || null,
					storage_details: form.storage_details || null,
				};
				setLoading(prev => ({ ...prev, submitting: true }));
				try {
					if (!isEditMode) {
						storeMaterials(payload);
					} else {
						const res = await axios.put(route('material-master.update', { id: material?.id }), payload);
						router.put(route('material-master.update', { id: material?.id }), payload);
						Toast.success('Item updated successfully!');
						router.visit(route('material-list'));
						setForm(INITIAL_FORM);
						setSubCategories([]);
					}
				} catch (err) {
					console.error(err);
					Toast.error('Failed to create item. Please try again.');
				} finally {
					setLoading(prev => ({ ...prev, submitting: false }));
				}
			}
		},
		[form]
	);

	return (
		<>
			<div className='mb-6 flex items-center'>
				{isEditMode && <BackButton label='' to='/material-master/material-list' />}
				{!isEditMode && <BackButton label='' to='/material-master/material-list' />}
				<div className='ml-4'>
					<h2 className='text-xl font-bold'>{isEditMode ? 'Edit ' : 'Create'} Material Item</h2>
					<p className='text-gray-500'>Bulk upload or manual creation on material master data</p>
				</div>

				<FormActionButtons
					isSubmitting={loading.submitting}
					onSubmit={handleSubmit}
					onCancel={() => router.visit(route('material-list'))}
					onBulkUpload={() => setOpenMMBulkUploadForm(true)}
					showBulkUpload={!isEditMode}
				/>
			</div>

			<div className={'space-y-3'}>
				<div className='rounded-lg border bg-gray-100 p-3'>
					<FormSectionHeader
						title={'Basic Item Details'}
						description={
							'Fill in the basic details of the material. This information is essential for inventory management and procurement processes.'
						}
					/>

					<div className='grid grid-cols-3 gap-6 rounded-lg border bg-white px-5 pb-5 pt-4'>
						<div>
							<div className='label'>Item Code</div>
							<Input
								id='itemCode'
								value={form.item_code}
								onChange={e => setField('item_code', e.target.value)}
								placeholder='Auto-generated or enter manually'
							/>
						</div>

						<div>
							<div className='flex justify-between'>
								<div className='label flex'>
									Main Category
									<button
										type='button'
										className='ml-2.5 mt-1 flex cursor-pointer text-xs font-semibold text-accent underline'
										onClick={fetchMainCategories}
										aria-label='Refresh categories'
									>
										<RefreshCcw
											className={`${loading.categories ? 'animate-spin' : ''} size-3 text-accent`}
										/>
									</button>
								</div>

								<button
									type='button'
									className='ml-1.5 mt-0.5 flex cursor-pointer text-xs font-semibold text-accent underline'
									onClick={() => window.open(route('material-master'), '_blank')}
								>
									<Plus className='mr-1 mt-0.5 h-3 w-3' />
									Add
								</button>
							</div>

							<div className='flex gap-2'>
								<Select
									value={form.main_category_id}
									onValueChange={value => resetSubCategoryOnMainChange(value)}
								>
									<SelectTrigger>
										<SelectValue placeholder='Select main category' />
									</SelectTrigger>
									<SelectContent>
										{mainCategories.map(c => (
											<SelectItem value={String(c.id)} key={c.id}>
												{c.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						<div>
							<div className='flex justify-between'>
								<div className='label flex'>
									Sub Category
									<button
										type='button'
										className='ml-2.5 mt-1 flex cursor-pointer text-xs font-semibold text-accent underline'
										onClick={fetchMainCategories}
										aria-label='Refresh categories'
									>
										<RefreshCcw
											className={`${loading.categories ? 'animate-spin' : ''} size-3 text-accent`}
										/>
									</button>
								</div>

								<button
									type='button'
									className='ml-1.5 mt-0.5 flex cursor-pointer text-xs font-semibold text-accent underline'
									onClick={() => window.open(route('material-master'), '_blank')}
								>
									<Plus className='mr-1 mt-0.5 h-3 w-3' />
									Add
								</button>
							</div>

							<div className='flex gap-2'>
								<Select
									value={form.sub_category_id}
									onValueChange={value => setField('sub_category_id', value)}
									disabled={!canPickSubCategory}
								>
									<SelectTrigger>
										<SelectValue
											placeholder={
												canPickSubCategory
													? 'Select sub category'
													: 'Please select a main category first'
											}
										/>
									</SelectTrigger>
									<SelectContent>
										{subCategories.map(c => (
											<SelectItem value={String(c.id)} key={c.id}>
												{c.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Item Type */}
						<div>
							<div className='label'>Item Type</div>
							<Select value={form.item_type} onValueChange={val => setField('item_type', val)}>
								<SelectTrigger>
									<SelectValue placeholder='Select item type' />
								</SelectTrigger>
								<SelectContent>
									{ITEM_TYPES.map(it => (
										<SelectItem value={it.value} key={it.value}>
											{it.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						{/* Item Display Name */}
						<div>
							<div className='label'>Item Display Name</div>
							<Input
								id='displayName'
								placeholder='Enter item name'
								value={form.name}
								onChange={e => setField('name', e.target.value)}
							/>
						</div>

						{/* Brand / Manufacturer */}
						<div>
							<div className='flex justify-between'>
								<div className='label flex'>
									Brand
									<button
										type='button'
										className='ml-2.5 mt-1 flex cursor-pointer text-xs font-semibold text-accent underline'
										onClick={fetchBrands}
										aria-label='Refresh brands'
									>
										<RefreshCcw
											className={`${loading.brands ? 'animate-spin' : ''} size-3 text-accent`}
										/>
									</button>
								</div>

								<AddBrandDialog onCreated={() => fetchBrands()}>
									<div className='ml-1.5 mt-0.5 flex cursor-pointer text-xs font-semibold text-accent underline'>
										<Plus className='mr-1 mt-0.5 h-3 w-3' />
										Add
									</div>
								</AddBrandDialog>
							</div>

							<div className='flex gap-2'>
								<Select value={form.brand_id} onValueChange={value => setField('brand_id', value)}>
									<SelectTrigger>
										<SelectValue placeholder='Select brand/manufacturer' />
									</SelectTrigger>
									<SelectContent>
										{brands.map(brand => (
											<SelectItem value={brand.id.toString()} key={brand.id}>
												{brand.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Model */}
						<div>
							<div className='label'>Model</div>
							<Input
								id='model'
								placeholder='Enter model'
								value={form.model}
								onChange={e => setField('model', e.target.value)}
							/>
						</div>

						{/* UOM */}
						<div>
							<div className='flex justify-between'>
								<div className='label flex'>
									Unit of Measure (UOM)
									<button
										type='button'
										className='ml-2.5 mt-1 flex cursor-pointer text-xs font-semibold text-accent underline'
										onClick={fetchUOM}
										aria-label='Refresh UOMs'
									>
										<RefreshCcw
											className={`${loading.uoms ? 'animate-spin' : ''} size-3 text-accent`}
										/>
									</button>
								</div>

								<button
									type='button'
									className='ml-1.5 mt-0.5 flex cursor-pointer text-xs font-semibold text-accent underline'
									onClick={() => window.open(route('settings.uom'), '_blank')}
								>
									<Plus className='mr-1 mt-0.5 h-3 w-3' />
									Add
								</button>
							</div>

							<div className='flex gap-2'>
								<Select value={form.uom_id} onValueChange={value => setField('uom_id', value)}>
									<SelectTrigger>
										<SelectValue placeholder='Select UOM' />
									</SelectTrigger>
									<SelectContent>
										{uoms.map(u => (
											<SelectItem value={u.id.toString()} key={u.id}>
												{u.name} ({u.abbreviation})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Description */}
						<div className='md:col-span-2'>
							<div className='label'>Description</div>
							<Textarea
								id='description'
								rows={3}
								placeholder='Enter description...'
								value={form.description}
								onChange={e => setField('description', e.target.value)}
							/>
						</div>
					</div>
				</div>

				{/* 2. Inventory & Pricing */}
				<div className='rounded-lg border bg-gray-100 p-3'>
					<FormSectionHeader
						title={'Inventory & Pricing'}
						description={
							'Manage inventory accounts, opening stock, and pricing details. This section is for financial tracking and inventory management.'
						}
					/>

					<div className='grid grid-cols-3 gap-6 rounded-lg border bg-white px-5 pb-5 pt-4'>
						{/* Inventory Account */}
						<div>
							<div className='label'>Inventory Account</div>
							<div className='flex gap-2'>
								<Select
									value={form.inventory_account_id}
									onValueChange={value => setField('inventory_account_id', value)}
								>
									<SelectTrigger>
										<SelectValue placeholder='Select inventory account' />
									</SelectTrigger>
									<SelectContent>
										{inventoryAccounts.map(it => (
											<SelectItem value={it.value} key={it.value}>
												{it.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Opening Stock Qty */}
						<div>
							<div className='label'>Opening Stock Quantity</div>
							<Input
								id='openingStockQty'
								type='number'
								placeholder='0'
								value={form.opening_stock_qty}
								onChange={e => setField('opening_stock_qty', e.target.value)}
							/>
						</div>

						{/* Unit Price */}
						<div>
							<div className='label'>Unit Price</div>
							<div className='flex gap-2'>
								<Input
									id='unitPrice'
									type='number'
									placeholder='0.00'
									value={form.unit_price}
									onChange={e => setField('unit_price', e.target.value)}
								/>
								<Select value={form.currency_id} onValueChange={val => setField('currency_id', val)}>
									<SelectTrigger className='min-w-[80px]'>
										<SelectValue placeholder='INR' />
									</SelectTrigger>
									<SelectContent>
										{CURRENCY_LIST.map(cur => (
											<SelectItem value={cur.value} key={cur.value}>
												{cur.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>
					</div>
				</div>

				{/* 3. Specifications */}
				<div className='rounded-lg border bg-gray-100 p-3'>
					<FormSectionHeader
						title={'Item Specifications'}
						description={'Provide detailed specifications for the material.'}
					/>

					<div className='grid grid-cols-3 gap-6 rounded-lg border bg-white px-5 pb-5 pt-4'>
						{/* Dimension Type & L/W/H */}
						<div>
							<div className='label'>Dimensions</div>
							<div className='flex gap-2'>
								<Select
									value={form.dimension_unit}
									onValueChange={val => setField('dimension_unit', val)}
								>
									<SelectTrigger>
										<SelectValue placeholder='Unit' />
									</SelectTrigger>
									<SelectContent>
										{DIMENSION_TYPES.map(it => (
											<SelectItem value={it.value} key={it.value}>
												{it.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								<Input
									placeholder='Length'
									type='number'
									value={form.dimension_length}
									onChange={e => setField('dimension_length', e.target.value)}
								/>
								<Input
									placeholder='Width'
									type='number'
									value={form.dimension_width}
									onChange={e => setField('dimension_width', e.target.value)}
								/>
								<Input
									placeholder='Height'
									type='number'
									value={form.dimension_height}
									onChange={e => setField('dimension_height', e.target.value)}
								/>
							</div>
						</div>

						{/* Weight */}
						<div>
							<div className='label'>Weight</div>
							<div className='flex gap-2'>
								<Input
									placeholder='Weight'
									type='number'
									value={form.weight}
									onChange={e => setField('weight', e.target.value)}
								/>
								<Select value={form.weight_unit} onValueChange={val => setField('weight_unit', val)}>
									<SelectTrigger>
										<SelectValue placeholder='kg' />
									</SelectTrigger>
									<SelectContent>
										{WEIGHT_UNITS.map(it => (
											<SelectItem value={it.value} key={it.value}>
												{it.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Color */}
						<div>
							<div className='label'>Color</div>
							<Input
								id='color'
								placeholder='Enter color'
								type='text'
								value={form.color}
								onChange={e => setField('color', e.target.value)}
							/>
						</div>

						{/* Size */}
						<div>
							<div className='label'>Size</div>
							<div className='flex gap-2'>
								<Input
									placeholder='Size'
									type='number'
									value={form.size}
									onChange={e => setField('size', e.target.value)}
								/>
								<Select value={form.size_unit} onValueChange={val => setField('size_unit', val)}>
									<SelectTrigger>
										<SelectValue placeholder='inch' />
									</SelectTrigger>
									<SelectContent>
										{SIZE_UNITS.map(it => (
											<SelectItem value={it.value} key={it.value}>
												{it.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Packaging Details */}
						<div>
							<div className='label'>Packaging Details</div>
							<Textarea
								id='packaging'
								rows={2}
								placeholder='Describe packaging...'
								value={form.packaging_details}
								onChange={e => setField('packaging_details', e.target.value)}
							/>
						</div>

						{/* Specification Description */}
						<div>
							<div className='label'>Specification Description</div>
							<Textarea
								id='specification'
								rows={2}
								placeholder='Describe specification...'
								value={form.specification_desc}
								onChange={e => setField('specification_desc', e.target.value)}
							/>
						</div>

						{/* Country of Origin */}
						<div>
							<div className='label'>Country of Origin</div>
							<Select value={form.country} onValueChange={val => setField('country', val)}>
								<SelectTrigger>
									<SelectValue placeholder='Select country' />
								</SelectTrigger>
								<SelectContent>
									{COUNTRY_LIST.map(c => (
										<SelectItem value={c.value} key={c.value}>
											{c.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						{/* Storage Details */}
						<div>
							<div className='label'>Storage Details</div>
							<Textarea
								id='storage'
								rows={2}
								placeholder='Describe storage details...'
								value={form.storage_details}
								onChange={e => setField('storage_details', e.target.value)}
							/>
						</div>
					</div>
				</div>

				<div className='flex pb-2 pt-3'>
					<div className='mx-auto'>
						<FormActionButtons
							isSubmitting={loading.submitting}
							onSubmit={handleSubmit}
							onCancel={() => router.visit(route('material-list'))}
							onBulkUpload={() => setOpenMMBulkUploadForm(true)}
							showBulkUpload={!isEditMode}
						/>
					</div>
				</div>
			</div>

			<DrawerWrapperRight
				open={openMMBulkUploadForm}
				setOpen={setOpenMMBulkUploadForm}
				title={'Bulk Upload Material'}
			>
				<MMBulkUploadForm />
			</DrawerWrapperRight>
		</>
	);
}
