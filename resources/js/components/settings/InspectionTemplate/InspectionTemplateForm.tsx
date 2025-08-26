import React, { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Toast } from '@/utils/toast';
import { router, usePage } from '@inertiajs/react';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DownloadIcon, FileIcon, Loader2, Plus, Save, Text, Trash, Trash2Icon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@headlessui/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AppInputField } from '@/components/A_shared/AppInputField';
import { TrashIcon } from '@heroicons/react/24/solid';
import { RESPONSE_TYPE } from '@/utils/helper';

const TYPE = [
	{ id: 1, name: 'Environmental', value: 'environmental' },
	{ id: 2, name: 'Health and Safety', value: 'health-and-safety' },
	{ id: 3, name: 'Materials', value: 'materials' },
	{ id: 4, name: 'Permit Compliance', value: 'permit-compliance' },
	{ id: 5, name: 'QA/QC', value: 'qa-qc' },
	{ id: 6, name: 'Quality Control', value: 'quality-control' },
	{ id: 7, name: 'Third Phase Quality Control', value: 'third-phase-quality-control' },
	{ id: 8, name: 'Site Work', value: 'site-work' },
];

interface FormField {
	id: number;
	title: string;
	details: string;
	responseType: string;
	requirePhoto: string;
}
export interface InspectionFormTemplate {
	id: number;
	module_name: string;
	form_fields?: string;
	created_by: number;
	updated_by: number;
	created_at: string;
	updated_at: string;
	name: string;
	description: string;
	type: string;
	attachments: {
		path: string;
		filename: string;
		url: string;
		size: number;
		mime_type: string;
	}[];
}

export default function InspectionTemplateForm({ title }: { title: string }) {
	const { existingInspectionTemplate } = usePage().props as unknown as {
		existingInspectionTemplate: InspectionFormTemplate;
	};
	const existingFormFields = existingInspectionTemplate?.form_fields
		? JSON.parse(existingInspectionTemplate.form_fields)
		: [{ id: Date.now(), title: '', details: '', responseType: '', requirePhoto: '' }];
	const [formData, setFormData] = useState<any>({
		title: existingInspectionTemplate?.name || '',
		description: existingInspectionTemplate?.description || '',
		type: existingInspectionTemplate?.type || '',
	});
	const [existingAttachments, setExistingAttachments] = useState<any[]>(() => {
		if (!existingInspectionTemplate?.attachments) return [];

		try {
			// Check if it's already an array (might be pre-parsed by the backend)
			if (Array.isArray(existingInspectionTemplate.attachments)) {
				return existingInspectionTemplate.attachments;
			}

			// Try to parse the JSON string
			const parsed = JSON.parse(existingInspectionTemplate.attachments);
			return Array.isArray(parsed) ? parsed : [];
		} catch (error) {
			console.error('Error parsing attachments:', error);
			// If it's a URL string that's not JSON, put it in an array
			return typeof existingInspectionTemplate.attachments === 'string'
				? [existingInspectionTemplate.attachments]
				: [];
		}
	});
	const [newAttachments, setNewAttachments] = useState<File[]>([]);
	const [items, setItems] = useState(existingFormFields);
	const [enabled, setEnabled] = useState({ isFormEnabled: true, isSubmitting: false });

	const handleAddItem = () => {
		setItems((prev: FormField[]) => [
			...prev,
			{ id: Date.now(), title: '', details: '', responseType: '', requirePhoto: '' },
		]);
	};

	const handleDeleteItem = (id: number) => {
		setItems((prev: FormField[]) => prev.filter((item: FormField) => item.id !== id));
	};

	const handleChange = (id: number, field: keyof (typeof items)[0], value: string) => {
		setItems((prev: FormField[]) =>
			prev.map((item: FormField) => (item.id === id ? { ...item, [field]: value } : item))
		);
		setEnabled((prev: { isFormEnabled: boolean; isSubmitting: boolean }) => ({ ...prev, isFormEnabled: true }));
	};

	const renderResponseField = (responseType: string) => {
		const selected = RESPONSE_TYPE.find(r => r.value === responseType);
		if (!selected) return null;

		if (selected.options) {
			return (
				<div className='flex flex-wrap items-center gap-4'>
					{selected.options.map(opt => (
						<div key={opt} className='flex items-center gap-2'>
							<input type='radio' id={opt} name={responseType} />
							<label htmlFor={opt} className='text-sm text-gray-700'>
								{opt}
							</label>
						</div>
					))}
				</div>
			);
		}

		switch (responseType) {
			case 'date':
				return <Input type='date' className='mt-2 max-w-sm' />;
			case 'number':
				return <Input type='number' placeholder='Enter a number' className='mt-2 max-w-sm' />;
			case 'text':
				return <Input type='text' placeholder='Enter text' className='mt-2 max-w-sm' />;
			case 'signature':
				return <Input type='text' placeholder='Enter signature' className='mt-2 max-w-sm' />;
			default:
				return null;
		}
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			setNewAttachments(Array.from(e.target.files));
		}
		setEnabled(prev => ({ ...prev, isFormEnabled: true }));
	};

	// Function to remove an existing attachment
	const removeExistingAttachment = (indexToRemove: number) => {
		setExistingAttachments(prevAttachments => prevAttachments.filter((_, index) => index !== indexToRemove));
	};

	// Function to remove a new attachment
	const removeNewAttachment = (indexToRemove: number) => {
		setNewAttachments(prevAttachments => prevAttachments.filter((_, index) => index !== indexToRemove));
	};

	const attachmentsList = () => {
		return (
			<>
				{/* Display existing attachments with remove option */}
				{existingAttachments.length > 0 && (
					<div className='col-span-full'>
						<div className='mt-2 space-y-2'>
							<h4 className='text-sm font-medium text-gray-700'>Existing Attachments</h4>
							{existingAttachments.map((attachment, index: number) => (
								<div
									key={index}
									className='flex items-center justify-between rounded-md border border-gray-200 p-2'
								>
									<div className='flex items-center space-x-2 text-sm text-gray-600'>
										<FileIcon className='h-4 w-4' />
										<span>{attachment?.filename}</span>
									</div>
									<a
										href={`/download-from-s3?key=${encodeURIComponent(attachment?.url)}`}
										target='_blank'
										rel='noreferrer'
										download
										className='ml-auto'
									>
										<DownloadIcon className='h-4 w-4 text-gray-500 hover:text-primary' />
									</a>
									<button
										type='button'
										className='mx-2 text-red-500 hover:text-red-700 focus:outline-none'
										onClick={() => removeExistingAttachment(index)}
									>
										<Trash2Icon className='h-4 w-4' />
									</button>
								</div>
							))}
						</div>
					</div>
				)}

				{/* Display newly added attachments with remove option */}
				{newAttachments.length > 0 && (
					<div className='col-span-full'>
						<div className='mt-2 space-y-2'>
							<h4 className='text-sm font-medium text-gray-700'>New Attachments</h4>
							{newAttachments.map((file, index) => (
								<div
									key={index}
									className='flex items-center justify-between rounded-md border border-gray-200 p-2'
								>
									<div className='flex items-center space-x-2 text-sm text-gray-600'>
										<FileIcon className='h-4 w-4' />
										<span>{file.name}</span>
									</div>
									<button
										type='button'
										className='text-red-500 hover:text-red-700 focus:outline-none'
										onClick={() => removeNewAttachment(index)}
									>
										<Trash2Icon className='h-4 w-4' />
									</button>
								</div>
							))}
						</div>
					</div>
				)}
			</>
		);
	};

	const handleSubmit = () => {
		try {
			const dataToSend = {
				existingAttachments: JSON.stringify(existingAttachments),
				...formData,
				items: items,
			};

			newAttachments.forEach((file, index) => {
				dataToSend[`attachments[${index}]`] = file;
			});
			const url = existingInspectionTemplate?.id
				? 'settings.update-inspection-template'
				: 'settings.store-inspection-template';
			const method = existingInspectionTemplate?.id ? 'put' : 'post';
			if (dataToSend) {
				router[method](
					route(url, existingInspectionTemplate?.id ? { id: existingInspectionTemplate.id } : {}),
					dataToSend,
					{
						onBefore: () => {
							setEnabled({ isSubmitting: true, isFormEnabled: true });
						},
						onSuccess: () => {
							Toast.success('Inspection template created successfully');
							router.visit(route('settings.inspection-template'));
						},
						onError: error => {
							Toast.error(Object.values(error)[0] || 'Failed to process inspection template');
						},
						onFinish: () => {
							setEnabled({ isSubmitting: false, isFormEnabled: false });
						},
					}
				);
			}
		} catch (error) {
			console.log('error', error);
		}
	};

	const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
		setEnabled(prev => ({ ...prev, isFormEnabled: true }));
	};

	return (
		<>
			<div className='mb-4 flex items-center justify-between'>
				<h2 className='text-lg font-semibold capitalize'>{title} Inspection Template</h2>
				<Button className='gap-2' onClick={handleSubmit} disabled={enabled.isSubmitting || items.length === 0}>
					{enabled.isSubmitting ? (
						<Loader2 className='h-4 w-4 animate-spin' aria-label='Saving...' />
					) : (
						<Save className='h-4 w-4' aria-hidden='true' />
					)}
					{existingInspectionTemplate?.id ? 'Update Form' : 'Save Form'}
				</Button>
			</div>
			<div className='mt-6 rounded-lg border bg-white'>
				<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
					<div>
						<Label className='ml-1' htmlFor='title'>
							Title
						</Label>
						<Input
							className='mt-2 w-full rounded-lg border px-3 py-2'
							type='text'
							value={formData.title}
							onChange={handleFormChange}
							id='title'
							name='title'
							placeholder='Enter Title...'
						/>
					</div>
					<div>
						<Label className='ml-1'>Type</Label>
						<div className='mt-2'>
							<Select
								value={formData.type}
								onValueChange={val => setFormData({ ...formData, type: val })}
							>
								<SelectTrigger className='w-full'>
									<SelectValue placeholder='Select Type..' />
								</SelectTrigger>
								<SelectContent>
									{TYPE.map(type => (
										<SelectItem key={type.value} value={type.value}>
											{type.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>
					<div className='col-span-full'>
						<Label className='ml-1'>Description</Label>
						<AppTextAreaField
							label=''
							id='description'
							name='description'
							value={formData.description}
							onChange={handleFormChange}
							placeholder='Enter Description'
						/>
					</div>
					{/* <div className='col-span-full'>
						<AppInputField
							id='attachments'
							name='attachments'
							label='Attachments'
							type='file'
							onChange={handleFileChange}
							multiple
						/>
						{attachmentsList()}
					</div> */}
				</div>
			</div>

			<div className='mt-6 rounded-lg border bg-white'>
				<Tabs defaultValue='builder'>
					<div className='flex items-center justify-between px-6 py-4'>
						<h2 className='text-lg font-semibold'>Inspection Items</h2>
						<TabsList className='grid grid-cols-2 gap-2'>
							<TabsTrigger value='builder'>Builder</TabsTrigger>
							<TabsTrigger value='preview'>Preview</TabsTrigger>
						</TabsList>
					</div>

					<TabsContent value='builder'>
						<Table className='divide-y divide-gray-200 border-b border-t'>
							<TableHeader className='bg-gray-100'>
								<TableRow className='text-xs font-bold uppercase'>
									<TableHead>Title</TableHead>
									<TableHead>Description</TableHead>
									<TableHead>Response Type</TableHead>
									<TableHead>Require Photo</TableHead>
									<TableHead className='text-right'>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{items.map((item: FormField) => (
									<TableRow key={item.id}>
										<TableCell>
											<Input
												placeholder='Enter title...'
												value={item.title}
												onChange={e => handleChange(item.id, 'title', e.target.value)}
											/>
										</TableCell>
										<TableCell>
											<Input
												placeholder='Enter description...'
												value={item.details}
												onChange={e => handleChange(item.id, 'details', e.target.value)}
											/>
										</TableCell>
										<TableCell>
											<Select
												value={item.responseType}
												onValueChange={val => handleChange(item.id, 'responseType', val)}
											>
												<SelectTrigger>
													<SelectValue placeholder='Select type' />
												</SelectTrigger>
												<SelectContent>
													<SelectGroup>
														{RESPONSE_TYPE.map(opt => (
															<SelectItem key={opt.value} value={opt.value}>
																{opt.name}
															</SelectItem>
														))}
													</SelectGroup>
												</SelectContent>
											</Select>
										</TableCell>
										<TableCell>
											<Select
												value={item.requirePhoto}
												onValueChange={val => handleChange(item.id, 'requirePhoto', val)}
											>
												<SelectTrigger>
													<SelectValue placeholder='Select option' />
												</SelectTrigger>
												<SelectContent>
													<SelectGroup>
														<SelectItem value='required'>Required</SelectItem>
														<SelectItem value='not-required'>Not Required</SelectItem>
													</SelectGroup>
												</SelectContent>
											</Select>
										</TableCell>
										<TableCell className='text-right'>
											<Button variant='ghost' onClick={() => handleDeleteItem(item.id)}>
												<div className='inline-flex cursor-pointer items-center'>
													<TrashIcon className='h-5 w-5 text-gray-500' />
												</div>
											</Button>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
						<div className='px-6 py-4'>
							<Button variant='default' onClick={handleAddItem}>
								<Plus className='mr-1 h-4 w-4' />
								Add Item
							</Button>
						</div>
					</TabsContent>
					<TabsContent value='preview'>
						<hr />
						<div className='mt-4 flex justify-center'>
							<Card className=''>
								<CardHeader>
									<CardTitle>Inspection Form Preview</CardTitle>
								</CardHeader>
								<CardContent className='p-6'>
									{items.length === 0 ? (
										<div className='flex h-32 items-center justify-center text-gray-500'>
											<p>No inspection items to display</p>
										</div>
									) : (
										<div className='flex flex-col items-center'>
											<form className='space-y-6' onSubmit={e => e.preventDefault()}>
												{items.map((item: FormField) => (
													<div key={item.id} className='space-y-2'>
														<Label>{item.title || 'Untitled'}</Label>
														{item.details && (
															<p className='ml-1 text-sm text-muted-foreground'>
																{item.details}
															</p>
														)}
														<div className='flex flex-wrap items-center gap-8'>
															<div className='min-w-[250px]'>
																{renderResponseField(item.responseType)}
															</div>
															{item.requirePhoto === 'required' && (
																<div className='-mt-5'>
																	<Label>Attachment</Label>
																	<Input type='file' className='mt-1 max-w-xs' />
																</div>
															)}
														</div>
													</div>
												))}
											</form>
										</div>
									)}
								</CardContent>
							</Card>
						</div>
					</TabsContent>
				</Tabs>
			</div>
		</>
	);
}
