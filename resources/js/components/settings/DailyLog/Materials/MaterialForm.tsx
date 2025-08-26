import React, { useEffect, useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Toast } from '@/utils/toast';
import { router } from '@inertiajs/react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { MATERIAL_CATEGORY } from '@/constants/material-category.constants';
import { cn } from '@/lib/utils';
import axios from 'axios';

interface MaterialCategory {
	id: number;
	name: string;
}
interface Material {
	id: number;
	name: string;
	description?: string;
	created_at: string;
	updated_at: string;
	material_categories?: MaterialCategory[];
}

export default function MaterialForm({
	setOpen,
	editMaterial,
}: {
	setOpen: (open: boolean) => void;
	editMaterial?: Material | null;
}) {
	const [formData, setFormData] = useState<any>({
		name: editMaterial?.name || '',
		description: editMaterial?.description || '',
	});
	const [isLoading, setIsLoading] = useState(false);
	const existingCategories =
		editMaterial?.material_categories?.map((category: MaterialCategory) => category.id) || [];
	const [selectedValues, setSelectedValues] = useState<number[]>(existingCategories);
	const [openCategory, setOpenCategory] = useState(false);
	const [categories, setCategories] = useState<MaterialCategory[]>([]);

	const handleSubmit = async () => {
		setIsLoading(true);
		const routeUrl = editMaterial ? 'settings.update-material' : 'settings.store-material';
		const method = editMaterial ? 'put' : 'post';
		if (editMaterial?.id) {
			formData.id = editMaterial.id;
		}
		formData.material_categories = selectedValues;
		router[method](route(routeUrl), formData, {
			onSuccess: () => {
				Toast.success('MaterialMaster ' + (editMaterial ? 'updated' : 'created') + ' successfully');
				setOpen(false);
			},
			onError: error => {
				Toast.error(
					Object.values(error)[0] || 'Failed to ' + (editMaterial ? 'update' : 'create') + ' material'
				);
			},
			onFinish: () => {
				setIsLoading(false);
			},
		});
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

	return (
		<>
			<div className='mx-4 mt-4 rounded-lg bg-white shadow'>
				<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='name'>
							Name
						</Label>
						<Input
							value={formData.name}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'
							type='text'
							id='name'
							name='name'
							onChange={e => setFormData({ ...formData, name: e.target.value })}
							placeholder={'Enter Name'}
						/>
					</div>

					<div className='col-span-2'>
						<Label className='ml-1' htmlFor='description'>
							Description
						</Label>
						<Input
							value={formData.description}
							className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'
							type='text'
							id='description'
							name='description'
							onChange={e => setFormData({ ...formData, description: e.target.value })}
							placeholder={'Enter Description'}
						/>
					</div>

					<div className='col-span-2'>
						<label className='inline-flex gap-1 text-xs font-medium text-gray-800'>Select Category</label>
						<div className='mt-2'>
							<Popover open={openCategory} onOpenChange={setOpenCategory}>
								<PopoverTrigger asChild>
									<Button
										variant='outline'
										role='combobox'
										aria-expanded={openCategory}
										className='w-full justify-between'
									>
										{selectedValues.length > 0
											? `${selectedValues.length} selected`
											: 'Select material category...'}
										<ChevronsUpDown className='ml-2 h-4 w-4 opacity-50' />
									</Button>
								</PopoverTrigger>
								<PopoverContent className='w-full p-0'>
									<Command>
										<CommandInput placeholder='Search category...' className='h-9' />
										<CommandList>
											<CommandGroup>
												{categories.length > 0 ? (
													categories?.map(material => (
														<CommandItem
															key={material.id}
															value={material.name}
															onSelect={() => {
																setSelectedValues(prev =>
																	prev.includes(material.id)
																		? prev.filter(val => val !== material.id)
																		: [...prev, material.id]
																);
															}}
														>
															{material.name}
															<Check
																className={cn(
																	'ml-auto',
																	selectedValues.includes(material.id)
																		? 'opacity-100'
																		: 'opacity-0'
																)}
															/>
														</CommandItem>
													))
												) : (
													<CommandEmpty>No categories found.</CommandEmpty>
												)}
											</CommandGroup>
										</CommandList>
									</Command>
								</PopoverContent>
							</Popover>
						</div>
					</div>
				</div>
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button variant='default' className='w-full capitalize' onClick={handleSubmit} disabled={isLoading}>
					{isLoading ? (editMaterial ? 'Updating...' : 'Saving...') : editMaterial ? 'Update' : 'Save'}
				</Button>
			</div>
		</>
	);
}
