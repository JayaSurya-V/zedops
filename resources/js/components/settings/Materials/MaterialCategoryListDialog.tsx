import React, { useEffect, useState } from 'react';
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Settings } from 'lucide-react';
import { DeleteOutlineDialog } from '@/components/A_shared/DeleteOutlineDialog';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import axios from 'axios';
import { usePage } from '@inertiajs/react';

export interface MaterialCategory {
	id: number;
	name: string;
}

const TABLE_HEADERS: { key: keyof MaterialCategory | 'actions'; label: string }[] = [
	{ key: 'name', label: 'Category Name' },
	{ key: 'actions', label: 'Action' },
];

export default function MaterialCategoryListDialog() {
	const { auth } = usePage().props as unknown as {
		auth: {
			user: {
				permissions: string[];
			};
		};
	};
	const initialCategories: MaterialCategory[] = [
		{ id: 1, name: 'Cement & Concrete' },
		{ id: 2, name: 'TMT Steel' },
		{ id: 3, name: 'Plumbing Materials' },
	];

	const [dialogOpen, setDialogOpen] = useState(false);
	const [categories, setCategories] = useState<MaterialCategory[]>([]);
	const [showAddForm, setShowAddForm] = useState(false);
	const [newCategory, setNewCategory] = useState('');

	const handleAddCategory = () => {
		if (!newCategory.trim()) return Toast.error('Category name is required');
		// setCategories(prev => [...prev, { id: Date.now(), name: newCategory.trim() }]);
		router.post(
			route('settings.store-material-category'),
			{ name: newCategory.trim() },
			{
				onSuccess: () => {
					Toast.success('MaterialMaster category added successfully');
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || 'Failed to add material category');
				},
				onFinish: () => {
					setNewCategory('');
					setShowAddForm(false);
					fetchCategories();
				},
			}
		);
	};

	const fetchCategories = async () => {
		try {
			const response = await axios.get(route('settings.material-category'));
			if (response.data.material_categories) {
				setCategories(response.data.material_categories);
			}
		} catch (error) {
			console.error('Failed to fetch material categories');
		}
	};
	useEffect(() => {
		fetchCategories();
	}, []);
	const handleDeleteCategory = (id: number) => {
		setCategories(prev => prev.filter(cat => cat.id !== id));
		router.delete(route('settings.delete-material-category', id), {
			onSuccess: () => {
				Toast.success('MaterialMaster category deleted successfully');
			},
			onError: error => {
				Toast.error(Object.values(error)[0] || 'Failed to delete material category');
			},
		});
	};

	return (
		<AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
			<AlertDialogTrigger asChild>
				<Button>
					<Settings className='mr-2 h-4 w-4' />
					Manage Categories
				</Button>
			</AlertDialogTrigger>
			<AlertDialogContent className='w-full max-w-2xl overflow-y-auto'>
				<AlertDialogHeader>
					<AlertDialogTitle>Material Categories</AlertDialogTitle>
					<AlertDialogDescription>View or add construction material categories</AlertDialogDescription>
				</AlertDialogHeader>

				<div className='h-full max-h-[calc(100vh-14rem)] overflow-y-auto rounded-lg border'>
					<Table>
						<TableHeader className='sticky top-0 bg-gray-100'>
							<TableRow className='text-xs font-bold uppercase'>
								{TABLE_HEADERS.map(header => (
									<TableHead className='pl-4 font-semibold text-gray-700' key={String(header.key)}>
										{header.label}
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{categories.map(category => (
								<TableRow key={category.id}>
									<TableCell className='pl-4'>{category.name}</TableCell>
									<TableCell
										className='cursor-pointer pl-4 text-destructive'
										// onClick={() => handleDeleteCategory(category.id)}
									>
										{!auth.user.permissions.includes('projects.dailylog.read-only') ? (
											<DeleteOutlineDialog
												showIcon
												onConfirm={() => handleDeleteCategory(category.id)}
											/>
										) : (
											<span className='px-4 text-gray-500'>-</span>
										)}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				{showAddForm && (
					<div className='mt-4 space-y-2 rounded-lg border border-t bg-gray-100 p-4'>
						<div>
							<Label>Category Name</Label>
							<div className='mt-2'>
								<Input
									placeholder='e.g. Flooring Materials'
									value={newCategory}
									onChange={e => setNewCategory(e.target.value)}
								/>
							</div>
						</div>

						<div className='flex justify-end space-x-2 pt-3'>
							<Button variant='outline' onClick={() => setShowAddForm(false)}>
								Close
							</Button>
							<Button onClick={handleAddCategory}>Add Category</Button>
						</div>
					</div>
				)}

				{!auth.user.permissions.includes('projects.dailylog.read-only') && (
					<AlertDialogFooter className='mt-4 justify-between'>
						<Button variant='outline' onClick={() => setDialogOpen(false)}>
							Close
						</Button>
						{!showAddForm && (
							<Button onClick={() => setShowAddForm(true)}>
								<Plus className='mr-2 h-4 w-4' />
								Add New Category
							</Button>
						)}
					</AlertDialogFooter>
				)}
			</AlertDialogContent>
		</AlertDialog>
	);
}
