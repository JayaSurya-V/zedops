import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import { MMSubCategoryForm } from './MMSubCategoryForm';
import { DeleteIconDialog } from '@/components/A_shared/DeleteIconDialog';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { MainCategory, SubCategory } from '@/interface/material-categories.interface';

interface MMSubCategoryListProps {
	mainCategory?: MainCategory;
}

const initialState = {
	title: '',
	description: '',
};

export const MMSubCategoryList: React.FC<MMSubCategoryListProps> = ({ mainCategory }) => {
	const [formData, setFormData] = useState(initialState);
	const [isLoading, setIsLoading] = useState(false);
	const [openSubCategoryFormDrawer, setOpenSubCategoryFormDrawer] = useState(false);
	const [isAddSubCategory, setIsAddSubCategory] = useState(true);
	const [selectedCategory, setSelectedCategory] = useState<SubCategory | null>(null);
	const [prevTitle, setPrevTitle] = useState(''); // <- separate from live form

	// Prefill on Edit / Reset on Add
	useEffect(() => {
		if (!isAddSubCategory && selectedCategory) {
			setFormData({
				title: selectedCategory.name ?? '',
				description: selectedCategory.description ?? '',
			});
			setPrevTitle(selectedCategory.name ?? '');
		}
		if (isAddSubCategory) {
			setFormData(initialState);
			setPrevTitle('');
		}
	}, [isAddSubCategory, selectedCategory]);

	const handleCreateSubCategory = (payload: any) => {
		if (!mainCategory) return;

		return router.post(
			route('material-master.categories.create', { type: 'sub' }),
			{ ...payload, parent_id: mainCategory.id },
			{
				onSuccess: () => {
					Toast.success('Sub category created');
					setOpenSubCategoryFormDrawer(false);
					setFormData(initialState);
				},
				onError: (errors) => {
					Toast.error('Failed to create sub category');
					console.error(errors);
				},
				preserveScroll: true,
			}
		);
	};

	const handleEditSubCategory = (payload: any) => {
		return router.put(
			route('material-master.categories.update', {
				id: payload.id,
				type: 'sub',
			}),
			payload,
			{
				onSuccess: () => {
					Toast.success('Sub category edited');
					setOpenSubCategoryFormDrawer(false);
					setFormData(initialState);
				},
				onError: (errors) => {
					Toast.error('Failed to edit sub category');
					console.error(errors);
				},
				preserveScroll: true,
			}
		);
	};

	const handleSubmit = async () => {
		const title = formData.title.trim();
		const description = formData.description.trim();

		if (!title || !description) {
			alert('Please fill all fields');
			return;
		}
		if (!mainCategory) {
			Toast.error('Please select a main category first.');
			return;
		}

		setIsLoading(true);
		try {
			if (isAddSubCategory) {
				await handleCreateSubCategory({ name: title, description });
			} else {
				if (!selectedCategory?.id) {
					Toast.error('No sub category selected to edit.');
					return;
				}

				const nameChanged = title !== prevTitle;

				// Minimal payload if name unchanged; full if changed
				const payload = nameChanged
					? { id: selectedCategory.id, name: title, description }
					: { id: selectedCategory.id, description };

				await handleEditSubCategory(payload);
			}
		} catch (error) {
			console.error(error);
			alert('Failed to save sub category');
		} finally {
			setIsLoading(false);
		}
	};

	const handleDeleteCategory = (category: SubCategory) => {
		return router.delete(route('material-master.categories.destroy', { id: category.id }), {
			onSuccess: () => {
				Toast.success(`${category.name} is deleted`);
				setFormData(initialState);
				if (selectedCategory?.id === category.id) {
					setSelectedCategory(null);
					setPrevTitle('');
				}
			},
			onError: (errors) => {
				Toast.error(`Failed to delete ${category.name}`);
				console.error(errors);
			},
			preserveScroll: true,
		});
	};

	return (
		<>
			<div className='rounded-lg border bg-gray-100 p-3'>
				<div className='mb-4 flex items-start justify-between'>
					<div className='ml-3'>
						<div className='text-base font-bold'>Sub Category</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>
							{mainCategory ? (
								<>Manage material sub categories for <b>{mainCategory.name}</b></>
							) : (
								<>Please select a valid main category to view or create sub categories.</>
							)}
						</div>
					</div>
					<Button
						variant='default'
						size='sm'
						onClick={() => {
							setIsAddSubCategory(true);
							setSelectedCategory(null);
							setOpenSubCategoryFormDrawer(true);
						}}
						disabled={!mainCategory}
					>
						<Plus className='mr-1 h-4 w-4' />
						Add
					</Button>
				</div>

				{mainCategory && mainCategory.sub_categories?.length ? (
					<div className='overflow-hidden rounded-lg border bg-white'>
						<Table className='rounded-lg'>
							<TableHeader className='border-gray-200'>
								<TableRow className='text-xs/6 font-bold uppercase'>
									<TableHead className='pl-6 font-bold text-gray-700'>Title</TableHead>
									<TableHead className='pl-6 font-bold text-gray-700'>Description</TableHead>
									<TableHead className='pl-6 font-bold text-gray-700'>Material Count</TableHead>
									<TableHead className='pl-6 font-bold text-gray-700'></TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{mainCategory.sub_categories.map((sub) => (
									<TableRow key={sub.id}>
										<TableCell className='cursor-pointer pl-6 font-medium text-gray-900'>
											{sub.name}
										</TableCell>
										<TableCell className='pl-6 font-medium text-gray-500'>
											{sub.description}
										</TableCell>
										<TableCell className='pl-6 font-medium text-gray-500'>
											<div className='cursor-pointer underline'>0</div>
										</TableCell>
										<TableCell className='pl-6 font-medium text-gray-500'>
											<div className='flex cursor-pointer space-x-4'>
												<PencilSquareIcon
													className='h-4 w-4'
													onClick={(e) => {
														e.stopPropagation();
														setIsAddSubCategory(false);
														setSelectedCategory(sub);
														setOpenSubCategoryFormDrawer(true);
														// form will be populated by the effect
													}}
												/>
												<DeleteIconDialog
													dialogTitle='Delete Sub Category'
													dialogDescription='Are you sure you want to delete this sub category? This action cannot be undone.'
													onConfirm={() => handleDeleteCategory(sub)}
												>
													<TrashIcon className='h-4 w-4' />
												</DeleteIconDialog>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				) : (
					<div className='flex min-h-[180px] items-center justify-center text-sm font-medium text-gray-500'>
						{mainCategory ? (
							<div>
								No sub categories found for&nbsp;
								<b><u>{mainCategory.name}</u></b>
							</div>
						) : (
							<div>No main category selected</div>
						)}
					</div>
				)}
			</div>

			<DrawerWrapperRight
				open={openSubCategoryFormDrawer}
				setOpen={setOpenSubCategoryFormDrawer}
				title={`${isAddSubCategory ? 'Add' : 'Edit'} Sub Category`}
			>
				<MMSubCategoryForm
					formData={formData}
					onChange={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
					onSubmit={handleSubmit}
					isLoading={isLoading}
				/>
			</DrawerWrapperRight>
		</>
	);
};
