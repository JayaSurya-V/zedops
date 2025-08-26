'use client';

import React, { useEffect, useState } from 'react';
import {
	Dialog,
	DialogTrigger,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
	DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Check, Plus } from 'lucide-react';
import { Input } from '@/components/ui';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import axios from 'axios';
import { REQUEST_TYPE_TEMPLATE_LIST, MaterialRequest } from '@/utils/helper';
import { usePage } from '@inertiajs/react';
import SelectDropDown from '@/components/A_shared/SelectDropDown';
import { CommandItem } from '@/components/ui/command';
import { cn } from '@/lib/utils';

interface RequestType {
	id?: number;
	name?: string;
	slug?: string;
}

export default function CreateRequestTypeDialog() {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const [isOpen, setIsOpen] = useState(false);
	const [selectionMode, setSelectionMode] = useState('');
	const [selectedTemplate, setSelectedTemplate] = useState<(typeof REQUEST_TYPE_TEMPLATE_LIST)[0] | null>(null);
	const [selectedRequestType, setSelectedRequestType] = useState<RequestType | null>(null);
	const [customRequestType, setCustomRequestType] = useState({
		name: '',
		numberPrefix: '',
	});
	const [requestType, setRequestType] = useState<RequestType[]>([]);
	const [customRequestTypeData, setCustomRequestTypeData] = useState<{ name: string; slug: string }>({
		name: '',
		slug: '',
	});
	const handleTemplateSelect = (template: (typeof REQUEST_TYPE_TEMPLATE_LIST)[0]) => {
		setSelectedTemplate(prev => (prev?.id === template.id ? null : template));
	};

	const handleStoreCustomRequestType = () => {
		const data: {
			name: string | undefined;
			number_prefix: string | undefined;
			dynamic_section_fields?: any;
			request_type_id?: number;
		} = {
			name: customRequestType.name,
			number_prefix: customRequestType.numberPrefix,
		};
		if (selectionMode === 'template') {
			data.name = selectedTemplate?.name;
			data.number_prefix = selectedTemplate?.numberPrefix;
			data.dynamic_section_fields = selectedTemplate?.dynamic_section_fields;
		}

		selectedRequestType?.id && (data.request_type_id = selectedRequestType?.id);
		if (selectedRequestType?.slug === 'purchase-request' && selectionMode !== 'template') {
			data.dynamic_section_fields = MaterialRequest;
		}
		axios
			.post(route('settings.store-request-type'), data)
			.then(response => {
				response?.data?.id && router.visit(route('settings.add-field-sets', response?.data?.id));
				Toast.success('Custom request type added successfully');
			})
			.catch(error => {
				console.log(error);
				Toast.error(
					typeof error.response?.data?.message === 'string'
						? error.response.data.message
						: 'Failed to add request type'
				);
			})
			.finally(() => {
				setIsOpen(false);
			});
	};
	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setCustomRequestType(prev => ({ ...prev, [name]: value }));
	};

	const fetchRequestType = async () => {
		try {
			const response = await axios.get(route('settings.all-request-type'));
			setRequestType(response?.data?.request_types);
		} catch (error) {
			console.error('Failed to fetch request types');
		}
	};

	const addRequestType = () => {
		customRequestTypeData.slug = customRequestTypeData.name.toLowerCase().replace(/\s+/g, '-');

		router.post(
			route('settings.create-request-type'),
			{
				name: customRequestTypeData.name,
				slug: customRequestTypeData.slug,
			},
			{
				onSuccess: () => {
					Toast.success('Custom request type added successfully');
				},
				onError: error => {
					console.log(error);
					Toast.error(Object.values(error)[0] || 'Failed to add request type');
				},
				onFinish: () => {
					setSelectionMode('');
					setCustomRequestTypeData({ name: '', slug: '' });
					fetchRequestType();
				},
			}
		);
	};

	const handleChangeAddType = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setCustomRequestTypeData(prev => ({ ...prev, [name]: value }));
	};

	const filterTemplateByType = (slug: string) => {
		return REQUEST_TYPE_TEMPLATE_LIST.filter(template => template.slug == slug);
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			{!auth?.user?.permissions?.includes('request_dashboard.read-only') && (
				<DialogTrigger onClick={() => fetchRequestType()}>
					<Button>
						<Plus className='mr-2 h-4 w-4' />
						Create Request Type
					</Button>
				</DialogTrigger>
			)}
			<DialogContent className='sm:max-w-[700px]'>
				<DialogHeader>
					<DialogTitle>Add Request Type</DialogTitle>
				</DialogHeader>

				<div className='grid gap-4 py-4'>
					<div className='text-sm'>Make a new request type or make a custom request type.</div>
					<div className='mb-3 mt-3 flex flex-col space-y-2'>
						<div className='mb-4 mt-2 text-sm font-semibold'>
							Select Template (or) Create New. &nbsp; <strong className='text-destructive'>*</strong>
						</div>
						<div className='flex items-center space-x-2'>
							<SelectDropDown
								selectedOption={selectedRequestType?.name || 'Choose Type'}
								optionsGroups={
									<>
										{requestType?.map(type => (
											<CommandItem
												key={type.id}
												value={type.id?.toString() || ''}
												onSelect={value => {
													const isSame = value === selectedRequestType?.id?.toString();
													const selectedType = requestType.find(
														type => type.id === Number(value)
													);
													setSelectedRequestType(
														isSame
															? null
															: {
																	id: selectedType?.id,
																	name: selectedType?.name,
																	slug: selectedType?.slug,
																}
													);
												}}
												className={cn(
													selectedRequestType?.id === type.id &&
														'bg-accent text-accent-foreground'
												)}
											>
												{type.name}
												<Check
													className={cn(
														'ml-auto',
														selectedRequestType?.id === type.id
															? 'opacity-100'
															: 'opacity-0'
													)}
												/>
											</CommandItem>
										))}
									</>
								}
							/>
							{!selectedRequestType?.id && (
								<Button variant='outline' className='h-10' onClick={() => setSelectionMode('add-new')}>
									Add
									<Plus className='h-4 w-4' />
								</Button>
							)}
						</div>
						{selectionMode === 'add-new' && !selectedRequestType?.id && (
							<div className='mt-4 space-y-2'>
								<div className='flex items-center space-x-2'>
									<Input
										name='name'
										type='text'
										placeholder='Enter the name of the new request type'
										className='w-[300px]'
										value={customRequestTypeData.name}
										onChange={handleChangeAddType}
									/>
									<Button className='h-10' onClick={() => addRequestType()}>
										Add New
									</Button>
								</div>
							</div>
						)}
					</div>

					{selectedRequestType?.id && (
						<div className='mb-3 mt-3'>
							<div className='mb-4 mt-2 text-sm font-semibold'>
								Choose. &nbsp; <strong className='text-destructive'>*</strong>
							</div>
							<RadioGroup
								value={selectionMode}
								onValueChange={setSelectionMode}
								className='flex space-x-12'
							>
								<div className='flex items-center space-x-2'>
									<RadioGroupItem value='template' id='template' />
									<Label htmlFor='template'>Start from Template</Label>
								</div>
								<div className='flex items-center space-x-2'>
									<RadioGroupItem value='custom' id='custom' />
									<Label htmlFor='custom'>Make New Custom Type</Label>
								</div>
							</RadioGroup>
						</div>
					)}

					{selectionMode === 'template' && (
						<div className='mb-6 rounded-md border shadow-sm'>
							<div className='mb-4 mt-2 px-4 py-2 text-sm font-semibold'>
								Select Template. &nbsp; <strong className='text-destructive'>*</strong>
							</div>
							<div className='flex flex-col space-y-2 pb-4'>
								{filterTemplateByType(selectedRequestType?.slug || '').length > 0 ? (
									filterTemplateByType(selectedRequestType?.slug || '').map((template, index) => (
										<div key={template.id} className='flex flex-col'>
											<div className='flex items-center space-x-2 px-4 pb-3 pt-0.5'>
												<Checkbox
													id={template.name}
													checked={selectedTemplate?.id === template.id}
													onCheckedChange={() => handleTemplateSelect(template)}
												/>
												<Label htmlFor={template.name}>{template.name}</Label>
											</div>
											{index < REQUEST_TYPE_TEMPLATE_LIST.length - 1 && <Separator />}
										</div>
									))
								) : (
									<div className='flex items-center justify-center'>
										<div className='text-center text-sm text-gray-500'>No record found</div>
									</div>
								)}
							</div>
						</div>
					)}

					{selectionMode === 'custom' && (
						<div className='mb-6 rounded-md border p-4 shadow-sm'>
							<div className='grid grid-cols-2 gap-4'>
								<div className=''>
									<div className='pb-2 text-sm font-semibold'>
										Name. &nbsp; <strong className='text-destructive'>*</strong>
									</div>
									<Input
										type='text'
										placeholder='Material Request'
										name='name'
										value={customRequestType.name}
										onChange={handleChange}
										className='w-full'
									/>
								</div>

								<div className=''>
									<div className='pb-2 text-sm font-semibold'>
										Number Prefix. &nbsp; <strong className='text-destructive'>*</strong>
									</div>
									<Input
										type='text'
										placeholder='MR'
										name='numberPrefix'
										value={customRequestType.numberPrefix}
										onChange={handleChange}
										className='w-full uppercase'
									/>
								</div>
							</div>
						</div>
					)}
				</div>

				<DialogFooter>
					<DialogClose>
						<Button variant='ghost' type='button'>
							Cancel
						</Button>
					</DialogClose>
					<Button type='button' onClick={handleStoreCustomRequestType}>
						Add
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
