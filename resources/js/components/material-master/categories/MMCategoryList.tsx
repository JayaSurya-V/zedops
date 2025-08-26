import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Plus } from 'lucide-react';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { MMCategoryForm } from '@/components/material-master/categories/MMCategoryForm';
import { DeleteIconDialog } from '@/components/A_shared/DeleteIconDialog';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MainCategory, MaterialCategory } from '@/interface/material-categories.interface';

interface MMCategoryListProps {
	mainCategories: MaterialCategory;
	selectedCategoryId: number;
	onSelect: (id: number) => void;
}

const initialState = {
	title: '',
	description: '',
	prefix: '',
	serial: '',
};

export const MMCategoryList: React.FC<MMCategoryListProps> = ({ mainCategories, selectedCategoryId, onSelect }) => {
	const [formData, setFormData] = React.useState(initialState);
	const [isLoading, setIsLoading] = useState(false);
	const [openCategoryFormDrawer, setOpenCategoryFormDrawer] = React.useState(false);
	const [isAddCategory, setIsAddCategory] = useState(true);
	const [selectedCategory, setSelectedCategory] = useState<MainCategory | null>(null);
	const [prevTitle, setPrevTitle] = useState('');

	useEffect(() => {
		if (!isAddCategory && selectedCategory) {
			setFormData({
				title: selectedCategory.name ?? '',
				description: selectedCategory.description ?? '',
				prefix: String(selectedCategory.code_prefix ?? ''),
				serial: String(selectedCategory.starting_serial_no ?? ''),
			});
			setPrevTitle(selectedCategory.name ?? '');
		}

		if (isAddCategory) {
			setFormData(initialState);
			setPrevTitle('');
		}
	}, [isAddCategory, selectedCategory]);

	const handleCreateCategory = (payload: any, type: 'main' | 'sub') => {
		return router.post(route('material-master.categories.create', { type }), payload, {
			onSuccess: () => {
				Toast.success('Main category created');
				setOpenCategoryFormDrawer(false);
				setFormData(initialState);
			},
			onError: errors => {
				Toast.error('Failed to create main category');
				console.error(errors);
			},
			preserveScroll: true,
		});
	};

	const handleEditCategory = (payload: any, type: 'main' | 'sub') => {
		return router.put(
			route('material-master.categories.update', {
				id: payload.id,
				type: type,
			}),
			payload,
			{
				onSuccess: () => {
					Toast.success(`${type === 'main' ? 'Main' : 'Sub'} category edited`);
					setOpenCategoryFormDrawer(false);
					setFormData(initialState);
				},
				onError: errors => {
					Toast.error(`Failed to edit ${type} category`);
					console.error(errors);
				},
				preserveScroll: true,
			}
		);
	};

	const handleSubmit = async () => {
		const { title, description, prefix, serial } = formData;

		if (!title || !description || !prefix || !serial) {
			alert('Please fill all fields');
			return;
		}

		setIsLoading(true);
		try {
			if (isAddCategory) {
				const payload = {
					name: title.trim(),
					description: description.trim(),
					code_prefix: prefix.trim(),
					starting_serial_no: serial,
				};
				handleCreateCategory(payload, 'main');
			} else {
				if (!selectedCategory) {
					Toast.error('No category selected to edit.');
					return;
				}

				const nameChanged = title !== prevTitle;
				if (nameChanged) {
					const payload = {
						id: selectedCategory.id,
						name: title,
						description,
						code_prefix: prefix,
						starting_serial_no: Number(serial),
					}
					handleEditCategory(payload, 'main');
				} else {
					const payload = {
						id: selectedCategory.id,
						description,
						code_prefix: prefix,
						starting_serial_no: Number(serial),
					}
					handleEditCategory(payload, 'main');
				}
			}
		} catch (err) {
			console.log('Failed to save category', err);
		} finally {
			setIsLoading(false);
		}
	};


	const handleDeleteCategory = (category: any) => {
		return router.delete(route('material-master.categories.destroy', { id: category.id }), {
			onSuccess: () => {
				Toast.success(`${category.name} is deleted`);
				setFormData(initialState);
			},
			onError: errors => {
				Toast.error(`Failed to delete ${category.name}`);
				console.error(errors);
			},
			preserveScroll: true,
		});
	};

	return (
		<>
			<div className={'rounded-lg border bg-gray-100 p-3'}>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-3'>
						<div className='text-base font-bold'>Main Category</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>Manage material main categories</div>
					</div>
					<Button
						variant='default'
						size='sm'
						onClick={() => {
							setOpenCategoryFormDrawer(true);
							setIsAddCategory(true);
							setFormData(initialState);
							setSelectedCategory(null);
						}}
					>
						<Plus className='mr-1 h-4 w-4' />
						Add
					</Button>
				</div>

				{mainCategories.data.length > 0 ? (
					<div className='overflow-hidden rounded-lg border bg-white'>
						<Table className={'rounded-lg'}>
							<TableHeader className={'border-gray-200'}>
								<TableRow className={'text-xs/6 font-bold uppercase'}>
									<TableHead className={'table-head'}>Name</TableHead>
									<TableHead className={'table-head'}>Description</TableHead>
									<TableHead className={'table-head'}>Serial</TableHead>
									<TableHead className={'table-head'}></TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{mainCategories.data.map(category => (
									<TableRow
										key={category.id}
										className={`cursor-pointer ${selectedCategoryId === category.id ? 'bg-accent text-white hover:bg-accent' : 'hover:bg-secondary'}`}
										onClick={() => onSelect(category.id)}
									>
										<TableCell
											className={`pl-4 font-medium ${selectedCategoryId === category.id ? 'text-white' : ''}`}
										>
											{category.name}
										</TableCell>
										<TableCell
											className={`pl-4 font-medium ${selectedCategoryId === category.id ? 'text-white' : ''}`}
										>
											{category.description}
										</TableCell>
										<TableCell
											className={`pl-4 font-medium ${selectedCategoryId === category.id ? 'text-white' : ''}`}
										>
											{category.code_prefix}
											{category.starting_serial_no}
										</TableCell>
										<TableCell
											className={`pl-4 font-medium ${selectedCategoryId === category.id ? 'text-white' : ''}`}
										>
											<div className='flex space-x-4'>
												<PencilSquareIcon
													className='h-4 w-4'
													onClick={e => {
														e.stopPropagation();
														setIsAddCategory(false);
														setSelectedCategory(category);
														onSelect(category.id);
														setOpenCategoryFormDrawer(true);
													}}
												/>
												<DeleteIconDialog
													dialogTitle='Delete Category'
													dialogDescription='Are you sure you want to delete this sub category? This action cannot be undone.'
													onConfirm={() => handleDeleteCategory(category)}
													children={<TrashIcon className='h-4 w-4' />}
												/>
												<ArrowRight className='h-4 w-4' onClick={() => onSelect(category.id)} />
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				) : (
					<div className='flex min-h-[180px] items-center justify-center text-sm font-medium text-gray-500'>
						No main category found, create new main category
					</div>
				)}
			</div>

			<DrawerWrapperRight
				open={openCategoryFormDrawer}
				setOpen={setOpenCategoryFormDrawer}
				title={`${isAddCategory ? 'Add' : 'Edit'} Category`}
				children={
					<MMCategoryForm
						formData={formData}
						onChange={(field, value) => setFormData(prev => ({ ...prev, [field]: value }))}
						onSubmit={handleSubmit}
						isLoading={isLoading}
					/>
				}
			/>
		</>
	);
};


