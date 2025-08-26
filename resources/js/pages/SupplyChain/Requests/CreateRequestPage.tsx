import _app from '@/pages/_app';
import React, { useState, useEffect } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui';
import RichTextEditor from '@/components/A_shared/RichTextEditor';
import { ArrowLeft, Check, DownloadIcon, FileIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { requestTemplate } from '@/interface/request.interface';
import { Textarea } from '@headlessui/react';
import { Toast } from '@/utils/toast';
import { TrashIcon } from '@heroicons/react/24/solid';
import { Attachments } from '@/interface/comments.interface';
import InputFile from '@/components/Document/InputFile';
import MultiSelectField from '@/components/A_shared/MultiSelectField';
import axios from 'axios';
import { Checkbox } from '@/components/ui/checkbox';
import SelectDropdown from '@/components/A_shared/SelectDropDown';
import { CommandItem } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { Material, UOM } from '@/interface/Material.interface';
import MaterialMasterDrawer from '@/components/material-master/drawer/MaterialMasterDrawer';

type Option = {
	value: string;
	label: string;
};
export default function CreateRequestPage() {
	const { data, setData, post } = useForm({
		content: '',
	});
	const { requestTemplate, projectId, request, auth } = usePage().props as unknown as {
		requestTemplate: requestTemplate;
		projectId: number;
		request?: any;
		auth: { user: { permissions: string[] } };
	};
	const [formData, setFormData] = useState<requestTemplate>({
		id: requestTemplate?.id || request?.id,
		request_id: requestTemplate?.request_id || request?.request_id,
		request_type_id: requestTemplate?.request_type_id || request?.request_type_id,
		name: requestTemplate?.name || request?.request_name,
		number_prefix: requestTemplate?.number_prefix || request?.number_prefix,
		description: requestTemplate?.description || request?.comments,
		attachments: requestTemplate?.attachments || request?.attachments,
		status: requestTemplate?.status || request?.status,
		dynamic_section_fields: requestTemplate?.dynamic_section_fields || request?.dynamic_fields,
		created_by: requestTemplate?.created_by || request?.created_by,
		updated_by: requestTemplate?.updated_by || request?.updated_by,
		created_at: requestTemplate?.created_at || request?.created_at,
		updated_at: requestTemplate?.updated_at || request?.updated_at,
		notification_users_data: requestTemplate?.notification_users_data || request?.notification_users_data,
	});

	const [dynamicValues, setDynamicValues] = useState<requestTemplate['dynamic_section_fields']>(
		requestTemplate?.dynamic_section_fields || request?.dynamic_fields
	);
	const [newAttachments, setNewAttachments] = useState<{ filename: string; file: File }[]>(
		request?.attachments || []
	);
	const [materials, setMaterials] = useState<Material[]>([]);
	const [UOM, setUOM] = useState<UOM[]>([]);
	const [people, setPeople] = useState<Option[]>([{ value: '', label: '' }]);
	const [sendNotification, setSendNotification] = useState<{ fieldId: string; userIds: string[]; enable: boolean }[]>(
		formData?.notification_users_data || []
	);

	const [openMaterialDrawer, setOpenMaterialDrawer] = useState(false);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData({
			...formData,
			[name]: value,
		});
	};

	const handleFetchUsers = async () => {
		try {
			const response = await axios.get(route('all-users'));
			if (response.data && response.data.users) {
				const users = response.data.users.map((user: { id: number; name: string }) => ({
					value: user.id.toString(),
					label: user.name,
				}));
				setPeople(users);
			}
		} catch (error) {
			console.error('Error fetching users:', error);
			return [];
		}
	};

	const handleFetchMaterials = async () => {
		try {
			const response = await axios.get(route('all-materials'));
			if (response.data && response.data.materials) {
				setMaterials(response.data.materials);
			}
		} catch (error) {
			console.error('Error fetching materials:', error);
			return [];
		}
	};

	const handleFetchUOM = async () => {
		try {
			const response = await axios.get(route('settings.all-uom'));
			if (response.data && response.data.uom) {
				setUOM(response.data.uom);
			}
		} catch (error) {
			console.error('Error fetching materials:', error);
			return [];
		}
	};

	useEffect(() => {
		handleFetchUsers();
		handleFetchMaterials();
		handleFetchUOM();
	}, []);

	const handleStoreRequest = () => {
		router.post(
			route('correspondence.store'),
			{ data: { ...formData, attachments: newAttachments, projectId } },
			{
				onSuccess: () => {
					router.get(route('correspondence'));
					Toast.success('Request created successfully');
				},
				onError: () => {
					Toast.error('Failed to create request try later');
				},
			}
		);
	};

	const handleUpdateRequest = () => {
		router.post(
			route('correspondence.update', request?.id),
			{ data: { ...formData, attachments: newAttachments, projectId } },
			{
				onSuccess: () => {
					router.get(route('correspondence'));
					Toast.success('Request updated successfully');
				},
				onError: () => {
					Toast.error('Failed to update request try later');
				},
			}
		);
	};

	const handleDynamicFieldChange = (section: any, field: any, value: any, childId?: string, labels?: string[]) => {
		const updatedData = [...dynamicValues];
		const sectionIndex = updatedData.findIndex((s: any) => s.section === section.section);
		if (sectionIndex === -1) return;

		const currentSection: any = { ...updatedData[sectionIndex] };

		if (childId) {
			const children = [...(currentSection.children || [])];
			const childIndex = children.findIndex(child => child.id.toString() === childId);
			if (childIndex === -1) return;

			const child = { ...children[childIndex] };
			const updatedFields = [...(child.fields || [])];
			const fieldIndex = updatedFields.findIndex(f => f.id.toString() === field.id.toString());

			if (fieldIndex !== -1) {
				updatedFields[fieldIndex] = {
					...updatedFields[fieldIndex],
					value,
					...(field.fieldType === 'dropdown' &&
						field.dropdownSelectedOptions === 'list_of_users' && { labels }),
				};
			}

			child.fields = updatedFields;
			children[childIndex] = child;
			currentSection.children = children;
		} else {
			const fields = [...(currentSection.fields || [])];
			const fieldIndex = fields.findIndex(f => f.id.toString() === field.id.toString());

			if (fieldIndex !== -1) {
				fields[fieldIndex] = {
					...fields[fieldIndex],
					value,
					...(field.fieldType === 'dropdown' &&
						field.dropdownSelectedOptions === 'list_of_users' && { labels }),
				};
			} else {
				fields.push({
					id: field.id,
					value,
					name: field.name,
					fieldType: field.fieldType,
					enabled: field.enabled,
					required: field.required,
					showInForm: field.showInForm,
					disabled: field.disabled,
					...(field.fieldType === 'dropdown' &&
						field.dropdownSelectedOptions === 'list_of_users' && { labels }),
				});
			}

			currentSection.fields = fields;
		}

		updatedData[sectionIndex] = currentSection;
		setDynamicValues(updatedData);
	};

	const handleAddLineItem = (sectionIndex: number) => {
		const updatedSections = [...dynamicValues];
		const section: any = updatedSections[sectionIndex];

		const newLineItem = {
			id: `${sectionIndex}-${Date.now()}`,
			fields: section.fields.map((field: any) => ({
				...field,
				value: '',
			})),
		};

		section.children = section.children || [];
		section.children.push(newLineItem);

		updatedSections[sectionIndex] = { ...section };
		setDynamicValues(updatedSections);
	};
	const handleDeleteLineItem = (sectionIndex: number, lineItemId: string) => {
		const updatedSections = [...dynamicValues];
		const section: any = updatedSections[sectionIndex];

		section.children = section.children?.filter((child: any) => child.id !== lineItemId);
		updatedSections[sectionIndex] = { ...section };

		setDynamicValues(updatedSections);
	};

	const booleanField = (item: any) => {
		return (
			<label className='flex items-center gap-3 text-sm'>
				<input
					onChange={e => handleDynamicFieldChange(item.section, item, e.target.checked)}
					type='checkbox'
					name={item.id.toString()}
					checked={item.value}
					disabled={item.disabled}
					className='mr-2 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary'
				/>
				{'Yes/No'}
			</label>
		);
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			// setIsLoading(prev => ({ ...prev, fileUpload: true }));
			const currentAttachments = Array.from(e.target.files).map(file => ({
				filename: file.name,
				file: file,
			}));
			setNewAttachments(currentAttachments);
			// setIsLoading(prev => ({ ...prev, fileUpload: false }));
		}
	};

	const updateAttachments = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			const currentAttachments = Array.from(e.target.files).map(file => ({
				filename: file.name,
				file: file,
			}));
			const mergedAttachments: any = [...newAttachments, ...currentAttachments];
			setNewAttachments(mergedAttachments);
		}
	};

	const handleSaveAsDraft = () => {
		formData.status = 'draft';
		formData.dynamic_section_fields = dynamicValues;
		formData.notification_users_data = sendNotification;
		if (request?.id) {
			handleUpdateRequest();
		} else {
			handleStoreRequest();
		}
	};

	const handleSubmit = () => {
		formData.status = 'open';
		formData.dynamic_section_fields = dynamicValues;
		formData.notification_users_data = sendNotification;
		if (request?.id) {
			handleUpdateRequest();
		} else {
			handleStoreRequest();
		}
	};

	const existingAttachments = (existingAttachments: any[]) => {
		const removeExistingAttachment = (indexToRemove: number) => {
			setNewAttachments(prev => prev.filter((_, index) => index !== indexToRemove));
		};

		return (
			<div className='mt-4'>
				<h4 className='text-sm font-medium text-gray-700'>Attachments</h4>
				<div className='mt-2 space-y-2'>
					{existingAttachments.map((attachment: Attachments, index: number) => (
						<div
							key={index}
							className='flex items-center justify-between rounded-md border border-gray-200 p-2'
						>
							<div className='flex items-center space-x-2 text-sm text-gray-600'>
								<FileIcon className='h-4 w-4' />
								<span>{attachment?.filename}</span>
							</div>
							{attachment?.url && (
								<a
									href={`/download-from-s3?key=${encodeURIComponent(attachment?.url)}`}
									target='_blank'
									rel='noreferrer'
									download
									className='ml-auto'
								>
									<DownloadIcon className='h-4 w-4 text-gray-500 hover:text-primary' />
								</a>
							)}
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
		);
	};

	const renderDynamicFields = (field: any, section: any, childId?: string) => {
		const handleSendNotificationUserId = (value: string[], fieldId: string) => {
			const existingNotification = sendNotification.find(notification => notification.fieldId === fieldId);
			if (existingNotification) {
				existingNotification.userIds = value;
			} else {
				sendNotification.push({ fieldId, userIds: value, enable: false });
			}
			setSendNotification([...sendNotification]);
		};

		const handleSendNotificationEnable = (fieldId: string, enable: boolean) => {
			const existingNotification = sendNotification.find(notification => notification.fieldId === fieldId);
			if (existingNotification) {
				existingNotification.enable = enable;
			}
			setSendNotification([...sendNotification]);
		};

		return (
			<>
				<div
					className={`${field?.dropdownSelectedOptions === 'list_of_users' ? 'col-span-3' : 'col-span-2'} `}
					key={field.id}
				>
					<div className='ml-1 pb-2 text-sm font-semibold capitalize'>
						{!childId && (
							<>
								{field.name} {field.required && <strong className='text-destructive'>*</strong>}
							</>
						)}
						{field?.dropdownSelectedOptions === 'list_of_users' && field.fieldType === 'dropdown' && (
							<div className='float-end flex items-center gap-2'>
								<p className='text-xs text-gray-500'>Notify</p>
								<Checkbox
									checked={
										sendNotification.find(
											notification => notification.fieldId == (childId || field.id)
										)?.enable
									}
									onCheckedChange={checked => {
										handleSendNotificationEnable(childId || field.id, Boolean(checked));
									}}
									className='h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary'
								/>
							</div>
						)}
					</div>

					{field.fieldType === 'dropdown' && (
						<>
							{field?.dropdownSelectedOptions === 'custom' && (
								<Select
									value={field.value}
									onValueChange={value => {
										handleDynamicFieldChange(section, field, value, childId);
									}}
								>
									<SelectTrigger>
										<SelectValue placeholder='Select' />
									</SelectTrigger>
									<SelectContent>
										<SelectGroup>
											{field?.dropdownOptions?.map((option: any) => (
												<SelectItem key={option} value={option}>
													{option}
												</SelectItem>
											))}
										</SelectGroup>
									</SelectContent>
								</Select>
							)}

							{field?.dropdownSelectedOptions === 'list_of_users' && (
								<div className='flex items-center space-x-2'>
									<MultiSelectField
										options={people}
										value={field.value}
										onChange={(value, labels) => {
											handleDynamicFieldChange(section, field, value, childId, labels);
											handleSendNotificationUserId(value, childId || field.id);
										}}
									/>
								</div>
							)}
							{field?.dropdownSelectedOptions === 'unit_of_measurement' && (
								<div className='flex items-center space-x-2'>
									<SelectDropdown
										selectedOption={field.value}
										optionsGroups={
											<>
												{UOM?.map((option: any) => (
													<CommandItem
														key={option.id}
														value={option.id}
														onSelect={value => {
															handleDynamicFieldChange(section, field, value, childId, [
																option.name,
															]);
														}}
													>
														{option.name}
														<Check
															className={cn(
																'ml-auto',
																field.value === option.id ? 'opacity-100' : 'opacity-0'
															)}
														/>
													</CommandItem>
												))}
											</>
										}
									/>
								</div>
							)}
							{field?.dropdownSelectedOptions === 'materials' && (
								<div className='flex items-center space-x-2'>
									<SelectDropdown
										selectedOption={field.value}
										optionsGroups={
											<>
												{materials?.map((option: any) => (
													<CommandItem
														key={option.id}
														value={option.id}
														onSelect={value => {
															handleDynamicFieldChange(section, field, value, childId, [
																option.name,
															]);
														}}
													>
														{option.name}
														<Check
															className={cn(
																'ml-auto',
																field.value === option.id ? 'opacity-100' : 'opacity-0'
															)}
														/>
													</CommandItem>
												))}
											</>
										}
									/>
								</div>
							)}
						</>
					)}

					{field.fieldType === 'textarea' && (
						<Textarea
							value={field.value}
							placeholder={field.name}
							className='w-full'
							onChange={e => handleDynamicFieldChange(section, field, e.target.value, childId)}
						/>
					)}

					{field.fieldType === 'boolean' && booleanField({ ...field, section })}

					{field.fieldType !== 'dropdown' &&
						field.fieldType !== 'textarea' &&
						field.fieldType !== 'boolean' && (
							<Input
								type={field.fieldType}
								name={field.name}
								value={field.value}
								placeholder={field.name}
								onChange={e => handleDynamicFieldChange(section, field, e.target.value, childId)}
								className='w-full'
							/>
						)}
				</div>
			</>
		);
	};

	const renderDynamicSection = (section: any, sectionIndex: number) => (
		<div key={sectionIndex} className='mx-8 my-6 rounded-md border bg-gray-100'>
			<div className='flex items-center justify-between border-b bg-gray-100'>
				<div className='px-6 py-3'>
					<span className='text-xs'>Section</span>
					<div className='text-base font-bold text-gray-700'>{section.section}</div>
				</div>
				{section.isDynamic && (
					<>
						<Button
							type='button'
							className='my-auto ml-auto mr-6 space-x-2'
							onClick={() => handleAddLineItem(sectionIndex)}
						>
							<PlusIcon className='mr-1 h-4 w-4' />
							Add Line Item
						</Button>

						<Button
							type='button'
							className='my-auto mr-6 space-x-2'
							onClick={() => {
								setOpenMaterialDrawer(true);
							}}
						>
							<PlusIcon className='mr-1 h-4 w-4' />
							Add Materials
						</Button>
					</>
				)}
			</div>
			<div className='border-b bg-white px-6 py-3'>
				<div className='grid grid-cols-12 items-end gap-4'>
					{/* Render the main fields */}
					{section.fields.map((field: any) => renderDynamicFields(field, section, undefined))}
				</div>
			</div>

			{/* Render dynamic line items (children) */}
			{section?.children?.map((child: any, childIndex: number) => (
				<div className='border-b bg-white px-6 py-3'>
					<div key={child.id} className='grid grid-cols-12 items-end gap-4'>
						{child.fields.map((field: any) =>
							renderDynamicFields(
								field,
								{
									...section,
									fields: child.fields,
								},
								child.id
							)
						)}

						<div className='col-span-1 flex justify-center'>
							<button
								type='button'
								className='text-gray-500'
								onClick={() => handleDeleteLineItem(sectionIndex, child.id)}
								aria-label='Delete line item'
							>
								<TrashIcon className='h-5 w-5' />
							</button>
						</div>
					</div>
				</div>
			))}
		</div>
	);

	return (
		<>
			<Head title='Request Dashboard' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='flex items-center space-y-2'>
					<div className='mr-6 flex items-center gap-4 pt-2'>
						<Button
							variant={'outline'}
							onClick={() => {
								router.get(route('requests'));
							}}
						>
							<ArrowLeft className='mr-2 h-4 w-4' />
							Back
						</Button>
					</div>
					<div>
						<h2 className='text-3xl font-bold'>
							{requestTemplate?.name || request?.request_name}
						</h2>
						<p className='text-muted-foreground'>
							Create a new {requestTemplate?.name || request?.request_name}.
						</p>
					</div>
				</div>

				<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
					{/*        GENERAL INFO SECTION        */}
					<div className='mx-8 my-6 rounded-md border bg-gray-100'>
						<div className='border-b bg-gray-100'>
							<div className='px-6 py-3'>
								<span className='text-xs'>Section</span>
								<div className='text-base font-bold text-gray-700'>General Info</div>
							</div>
						</div>

						<div className='bg-white'>
							<div className='px-6 py-3'>
								<div className='grid grid-cols-3 gap-4 py-5'>
									<div className=''>
										<div className={'ml-1 pb-2 text-sm font-semibold'}>
											Number Prefix <strong className='text-destructive'>*</strong>
										</div>
										<Input
											placeholder='Enter Request Number'
											name='number_prefix'
											value={formData.number_prefix}
											disabled
											onChange={handleChange}
											className='w-full'
										/>
									</div>

									<div className=''>
										<div className={'ml-1 pb-2 text-sm font-semibold'}>
											Request Number <strong className='text-destructive'>*</strong>
										</div>
										<Input
											placeholder='Enter Request Number'
											name='request_id'
											value={formData.request_id}
											onChange={handleChange}
											className='w-full'
										/>
									</div>

									<div className=''>
										<div className={'ml-1 pb-2 text-sm font-semibold'}>
											Select Status <strong className='text-destructive'>*</strong>
										</div>
										<Select
											value={formData.status}
											onValueChange={value =>
												setFormData({ ...formData, status: value as 'open' | 'closed' })
											}
										>
											<SelectTrigger>
												<SelectValue placeholder='Select Status' />
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													<SelectItem value='open'>Open</SelectItem>
													<SelectItem value='closed'>Closed</SelectItem>
												</SelectGroup>
											</SelectContent>
										</Select>
									</div>

									{/* <div className=''>
										<div className={'ml-1 pb-2 text-sm font-semibold'}>
											Subject <strong className='text-destructive'>*</strong>
										</div>
										<Input placeholder='Enter Subject' value={''} onChange={e => {}} className='w-full' />
									</div> */}
								</div>
							</div>
						</div>
					</div>

					{/*
						REPEATED FIELD SECTION - IF REPEATED FIELD IS SELECTED, THEN ENABLE ADD BUTTON, EDIT AND DELETE
					    BUTTONS. IF NOT, THEN DISABLE THEM.
					*/}
					{dynamicValues?.map((section: any, sectionIndex: number) => {
						return <>{renderDynamicSection(section, sectionIndex)}</>;
					})}

					{/*    COMMENT SECTION    */}
					<div className='mx-8 my-6 rounded-md border bg-gray-100'>
						<div className='border-b bg-gray-100'>
							<div className='px-6 py-3'>
								<span className='text-xs'>Section</span>
								<div className='text-base font-bold text-gray-700'>Comments</div>
							</div>
						</div>

						<div className='bg-white'>
							<div className='px-6 py-3'>
								<div className='grid grid-cols-3 gap-4 py-5'>
									<div className='col-span-2'>
										<div className={'ml-1 pb-2 text-sm font-semibold'}>
											Description <strong className='text-destructive'>*</strong>
										</div>
										<RichTextEditor
											value={formData.description || ''}
											onChange={value => setFormData({ ...formData, description: value })}
										/>
									</div>

									<div className='col-span-2'>
										<div className={'ml-1 pb-2 text-sm font-semibold'}>Attachments</div>
										<InputFile
											handleInputFile={(e: React.ChangeEvent<HTMLInputElement>) =>
												request?.id ? updateAttachments(e) : handleFileChange(e)
											}
										/>
									</div>
									<div className='col-span-2'>{existingAttachments(newAttachments || [])}</div>
								</div>
							</div>
						</div>
					</div>
					<div className='mt-12 flex items-center gap-4 border-t'>
						<div className='ml-auto space-x-4 px-8 py-6'>
							<Button
								variant={'ghost'}
								onClick={() => {
									router.get(route('correspondence'));
								}}
							>
								Cancel
							</Button>
							<Button variant={'outline'} onClick={handleSaveAsDraft}>
								{request?.id ? 'Update as Draft' : 'Save as Draft'}
							</Button>
							<Button variant={'default'} onClick={handleSubmit}>
								{request?.id ? 'Continue' : 'Create Request'}
							</Button>
						</div>
					</div>
				</div>
			</div>

			{openMaterialDrawer && (
				<MaterialMasterDrawer openDrawer={openMaterialDrawer} setOpenDrawer={setOpenMaterialDrawer} />
			)}
		</>
	);
}

CreateRequestPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
