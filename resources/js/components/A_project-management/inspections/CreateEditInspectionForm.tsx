import React, { useEffect, useState } from 'react';
import { Check, CircleX, Download, DownloadIcon, FileIcon, Loader2, Plus, Trash2Icon, XIcon } from 'lucide-react';
import { TrashIcon } from '@heroicons/react/24/solid';
import { Link, router } from '@inertiajs/react';
import { Button, Input } from '@/components/ui';
import { Card, CardContent } from '@/components/ui/card';
import { usePage } from '@inertiajs/react';
import { InspectionFormTemplate } from '@/interface/inspection.interface';
import { Badge } from '@/components/ui/badge';
import { Toast } from '@/utils/toast';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { isMobile } from 'react-device-detect';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RESPONSE_TYPE } from '@/utils/helper';

export default function CreateEditInspectionForm() {
	let { formFields } = usePage().props as unknown as { formFields: InspectionFormTemplate };
	const [formData, setFormData] = useState<InspectionFormTemplate['form_fields']>(formFields?.form_fields || []);
	const [desktopFormData, setDesktopFormData] = useState<InspectionFormTemplate['form_fields']>(
		formFields?.form_fields || []
	);
	const [mobileFormData, setMobileFormData] = useState<InspectionFormTemplate['form_fields']>(
		formFields?.form_fields || []
	);
	const [loading, setLoading] = useState(false);
	const [signature, setSignature] = useState(formFields?.signature || '');
	const [enabledCustomFields, setEnabledCustomFields] = useState(false);
	const [customFields, setCustomFields] = useState({
		id: '',
		title: '',
		details: '',
		responseType: '',
		requirePhoto: '',
	});

	const handleSubmit = () => {
		setLoading(true);
		const url = formFields.id ? 'update-inspection' : 'store-inspection';
		const params = formFields.id
			? {
					project_id: Number(formFields.project_id),
					dynamic_data: isMobile ? mobileFormData : desktopFormData,
					signature,
				}
			: {
					name: formFields.name,
					description: formFields.description,
					inspection_type: formFields.type,
					dynamic_data: isMobile ? mobileFormData : desktopFormData,
					project_id: Number(formFields.project_id),
					dynamic_form_id: Number(formFields.dynamic_form_id),
					signature,
				};

		router.post(route(url, formFields.id ? { id: formFields.id } : {}), params, {
			onSuccess: () => {
				Toast.success(`Inspection ${formFields.id ? 'updated' : 'created'} successfully`);
				router.visit(route('inspections'));
			},
			onError: error => {
				Toast.error(Object.values(error)[0] || `Failed to ${formFields.id ? 'update' : 'create'} inspection`);
			},
			onFinish: () => {
				setLoading(false);
			},
		});
	};

	const handleDownload = () => {
		window.open(route('reports.generate-inspection', { id: formFields.id }), '_blank');
	};

	const handleAddNewCustomField = () => {
		const id = String(formData.length + 1 + mobileFormData.length + desktopFormData.length);
		setEnabledCustomFields(true);
		if (customFields.responseType && customFields.requirePhoto) {
			setFormData([...formData, { ...customFields, id }]);
			if (isMobile) {
				setMobileFormData([...mobileFormData, { ...customFields, id }]);
			} else {
				setDesktopFormData([...desktopFormData, { ...customFields, id }]);
			}
			setCustomFields({
				id: '',
				title: '',
				details: '',
				responseType: '',
				requirePhoto: '',
			});
			setEnabledCustomFields(false);
		}
	};

	const handleRemoveCustomField = () => {
		setCustomFields({
			id: '',
			title: '',
			details: '',
			responseType: '',
			requirePhoto: '',
		});
		setEnabledCustomFields(false);
	};

	const handleHeaderChange = (item: InspectionFormTemplate['form_fields'][number], e: any) => {
		const { name, value } = e.target;
		const currentFormData = isMobile ? [...mobileFormData] : [...desktopFormData];
		const index = currentFormData.findIndex(data => data.id.toString() === item.id.toString());
		if (index >= 0) {
			currentFormData[index] = {
				...currentFormData[index],
				[name]: value,
			};
			if (isMobile) {
				setMobileFormData(currentFormData);
			} else {
				setDesktopFormData(currentFormData);
			}
			setFormData(currentFormData); // 🔑 keep formData in sync
		}
	};

	const handleChange = (item: InspectionFormTemplate['form_fields'][number], e: any) => {
		const { value } = e.target;
		const currentFormData = isMobile ? [...mobileFormData] : [...desktopFormData];
		const index = currentFormData.findIndex(data => data.id.toString() === item.id.toString());

		if (index >= 0) {
			currentFormData[index] = {
				...currentFormData[index],
				value,
			};
		} else {
			currentFormData.push({
				id: item.id,
				value,
				responseType: item.responseType,
				title: item.title,
				details: item.details,
				requirePhoto: item.requirePhoto,
			});
		}

		if (isMobile) {
			setMobileFormData(currentFormData);
		} else {
			setDesktopFormData(currentFormData);
		}
		setFormData(currentFormData); // 🔑 keep formData in sync
	};

	const handleFileChange = (item: InspectionFormTemplate['form_fields'][number], e: any) => {
		const file = e.target.files?.[0] || null;
		const currentFormData = isMobile ? [...mobileFormData] : [...desktopFormData];
		const index = currentFormData.findIndex(data => data.id.toString() === item.id.toString());
		if (index >= 0) {
			currentFormData[index] = {
				...currentFormData[index],
				attachment: file
					? {
							filename: file.name,
							size: file.size,
							mime_type: file.type,
							file,
						}
					: undefined,
			};
		}
		if (isMobile) {
			setMobileFormData(currentFormData);
		} else {
			setDesktopFormData(currentFormData);
		}
		setFormData(currentFormData); // 🔑 keep formData in sync
	};
	const radioFieldsType = ['true-false', 'pass-fail', 'yes-no', 'safe-at-risk', 'conforming-non-conforming'];
	const radioFields = (type: string, item: any) => {
		const [first, second, third = null] = type.split('-');
		return (
			<>
				<label key={first} className='flex items-center'>
					<input
						onChange={e => handleChange(item, e)}
						type='radio'
						name={`${type}-${item.id}`}
						value={first}
						defaultChecked={item.value === first}
						className='mr-2 text-emerald-900 focus:ring-primary'
					/>
					{first}
				</label>
				<label key={second} className='flex items-center'>
					<input
						defaultChecked={item.value === second}
						onChange={e => handleChange(item, e)}
						type='radio'
						name={`${type}-${item.id}`}
						value={second}
						className='mr-2 text-emerald-900 focus:ring-primary'
					/>
					{second}
					{third && <span className='ml-2'>{third}</span>}
				</label>

				<label key={'not-applicable'} className='flex items-center'>
					<input
						defaultChecked={
							item.value === 'not-applicable' && item.value !== second && item.value !== first
						}
						onChange={e => handleChange(item, e)}
						type='radio'
						name={`${type}-${item.id}`}
						value={'not-applicable'}
						className='mr-2 text-emerald-900 focus:ring-primary'
					/>
					{'N/A'}
				</label>
			</>
		);
	};

	const customFieldDesktopComponent = (index: number) => {
		return (
			<TableRow>
				<TableCell className='pl-4 sm:pl-8'>{index}</TableCell>
				<TableCell className='pl-4 sm:pl-8'>
					<Input
						placeholder='Enter title...'
						value={customFields.title}
						onChange={e => setCustomFields({ ...customFields, title: e.target.value })}
					/>
				</TableCell>
				<TableCell className='pl-4 sm:pl-8'>
					<Input
						placeholder='Enter description...'
						value={customFields.details}
						onChange={e => setCustomFields({ ...customFields, details: e.target.value })}
					/>
				</TableCell>
				<TableCell className='pl-4 sm:pl-8'>
					<Select
						value={customFields.responseType}
						onValueChange={val => setCustomFields({ ...customFields, responseType: val })}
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
				<TableCell className='pl-4 sm:pl-8'>
					<Select
						value={customFields.requirePhoto}
						onValueChange={val => setCustomFields({ ...customFields, requirePhoto: val })}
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
			</TableRow>
		);
	};

	const customFieldMobileComponent = (index: number) => {
		return (
			<Card key={index} className='mb-4 shadow-sm'>
				<CardContent className='space-y-4 py-4'>
					<div>
						<Input
							placeholder='Enter title...'
							value={customFields.title}
							onChange={e => setCustomFields({ ...customFields, title: e.target.value })}
						/>
					</div>
					<div>
						<Input
							placeholder='Enter description...'
							value={customFields.details}
							onChange={e => setCustomFields({ ...customFields, details: e.target.value })}
						/>
					</div>
					<div>
						<Select
							value={customFields.responseType}
							onValueChange={val => setCustomFields({ ...customFields, responseType: val })}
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
					</div>
					<Select
						value={customFields.requirePhoto}
						onValueChange={val => setCustomFields({ ...customFields, requirePhoto: val })}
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
				</CardContent>
			</Card>
		);
	};

	const desktopTabView = (value: InspectionFormTemplate['form_fields']) => {
		const handleDeleteDesktopFieldItem = (id: string) => {
			const fields = [...value];
			const updatedFields = fields.filter(item => item.id !== id);

			setDesktopFormData(updatedFields);
			setFormData(updatedFields);
		};
		return (
			<div className='mx-auto w-full max-w-full px-4 py-8'>
				<Card className='w-full shadow-sm'>
					<CardContent>
						<div className='overflow-x-auto'>
							<Table className='min-w-[800px]'>
								<TableHeader>
									<TableRow className='text-xs/6 font-bold uppercase'>
										<TableHead className='pl-4 text-gray-700 sm:pl-8'>S.No</TableHead>
										<TableHead className='pl-4 text-gray-700 sm:pl-8'>Title</TableHead>
										<TableHead className='pl-4 text-gray-700 sm:pl-8'>Description</TableHead>
										<TableHead className='pl-4 text-gray-700 sm:pl-8'>Status</TableHead>
										<TableHead className='pl-4 text-gray-700 sm:pl-8'>Attachment</TableHead>
										<TableHead className='pl-4 text-gray-700 sm:pl-8'>Action</TableHead>
									</TableRow>
								</TableHeader>

								<TableBody>
									{value.map((item: InspectionFormTemplate['form_fields'][number], index: number) => (
										<TableRow key={index}>
											<TableCell className='pl-4 sm:pl-8'>{index + 1}</TableCell>
											<TableCell className='pl-4 sm:pl-8'>
												<Input
													type='text'
													placeholder='Title'
													value={item.title}
													name='title'
													className='w-full'
													onChange={e => handleHeaderChange(item, e)}
												/>
											</TableCell>
											<TableCell className='pl-4 sm:pl-8'>
												<Input
													type='text'
													placeholder='Description'
													value={item.details}
													name='details'
													className='w-full'
													onChange={e => handleHeaderChange(item, e)}
												/>
											</TableCell>
											<TableCell className='pl-4 sm:pl-8'>
												<div className='w-full'>
													{radioFieldsType.includes(item.responseType) && (
														<div className='flex flex-wrap gap-2 capitalize'>
															{radioFields(item.responseType, item)}
														</div>
													)}

													{item.responseType === 'text' && (
														<Input
															type='text'
															placeholder='Enter text'
															value={item.value}
															className='w-full'
															onChange={e => handleChange(item, e)}
														/>
													)}

													{item.responseType === 'number' && (
														<Input
															type='number'
															placeholder='Enter number'
															className='w-full'
															value={item.value}
															onChange={e => handleChange(item, e)}
														/>
													)}

													{item.responseType === 'date' && (
														<Input
															type='date'
															value={item.value}
															className='w-full'
															onChange={e => handleChange(item, e)}
														/>
													)}

													{item.responseType === 'signature' && (
														<Input
															type='text'
															placeholder='Enter signature'
															className='w-full'
															value={item.value}
															onChange={e => handleChange(item, e)}
														/>
													)}
												</div>
											</TableCell>
											<TableCell className='pl-4 text-center sm:pl-8'>
												{item.requirePhoto === 'required' ||
												item.requirePhoto === 'optional' ? (
													<div className='w-full'>
														{!item?.attachment ? (
															<Input
																type='file'
																className='mt-1 w-full'
																onChange={e => handleFileChange(item, e)}
															/>
														) : (
															<div className='flex flex-col items-start justify-between gap-2 rounded-md border border-gray-200 p-2 sm:flex-row sm:items-center'>
																<div className='flex items-center space-x-2 text-sm text-gray-600'>
																	<FileIcon className='h-4 w-4' />
																	<span
																		className='max-w-[140px] truncate sm:max-w-[200px]'
																		title={item?.attachment?.filename}
																	>
																		{item?.attachment?.filename}
																	</span>
																</div>
																<div className='flex items-center gap-2'>
																	{item?.attachment?.url && (
																		<a
																			href={`/download-from-s3?key=${encodeURIComponent(item?.attachment?.url)}`}
																			target='_blank'
																			rel='noreferrer'
																			download
																		>
																			<DownloadIcon className='h-4 w-4 text-gray-500 hover:text-primary' />
																		</a>
																	)}
																	<button
																		type='button'
																		onClick={() => {
																			const updatedFormData = [
																				...(isMobile
																					? mobileFormData
																					: desktopFormData),
																			];
																			const index = updatedFormData.findIndex(
																				data =>
																					data.id.toString() ===
																					item.id.toString()
																			);
																			if (index !== -1) {
																				updatedFormData[index].attachment =
																					null;
																				if (isMobile) {
																					setMobileFormData(updatedFormData);
																				} else {
																					setDesktopFormData(updatedFormData);
																				}
																				setFormData(updatedFormData); // 🔑 keep in sync
																			}
																		}}
																		className='text-red-500 hover:text-red-700 focus:outline-none'
																	>
																		<Trash2Icon className='h-4 w-4' />
																	</button>
																</div>
															</div>
														)}
													</div>
												) : (
													<span>-</span>
												)}
											</TableCell>
											<TableCell className='pl-4 sm:pl-8'>
												<Button
													variant='ghost'
													onClick={() => handleDeleteDesktopFieldItem(item.id)}
												>
													<div className='inline-flex cursor-pointer items-center'>
														<TrashIcon className='h-5 w-5 text-gray-500' />
													</div>
												</Button>
											</TableCell>
										</TableRow>
									))}
									{enabledCustomFields && customFieldDesktopComponent(value.length + 1)}
								</TableBody>
							</Table>

							{enabledCustomFields ? (
								<div className='flex justify-end gap-1'>
									<Button
										className='flex justify-end gap-2'
										variant='ghost'
										onClick={handleAddNewCustomField}
									>
										<Check className='h-10 w-10 cursor-pointer text-primary' />
									</Button>
									<Button
										className='flex justify-end gap-2'
										variant='ghost'
										onClick={handleRemoveCustomField}
									>
										<CircleX className='h-10 w-10 cursor-pointer text-primary' />
									</Button>
								</div>
							) : (
								<Button
									className='float-right flex justify-end gap-2'
									variant='ghost'
									onClick={handleAddNewCustomField}
								>
									<Plus className='h-10 w-10 cursor-pointer text-primary' />
									<span className='text-primary'>Add New</span>
								</Button>
							)}
						</div>

						<div className='mt-6 flex flex-col gap-4 sm:flex-row sm:justify-between'>
							<div className='flex w-full items-center gap-2 sm:w-1/3'>
								<label className='text-sm font-medium text-gray-700'>Signature:</label>
								<Input
									type='text'
									placeholder='Enter signature'
									name='signature'
									value={signature}
									className='w-full'
									onChange={e => setSignature(e.target.value)}
								/>
							</div>
							<Button
								variant='ghost'
								className='flex items-center gap-2 self-start sm:self-auto'
								onClick={handleDownload}
							>
								<Download className='h-5 w-5' />
								<span className='text-sm'>Export to PDF</span>
							</Button>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	};

	const mobileView = (value: InspectionFormTemplate['form_fields']) => {
		const handleDeleteMobileFieldItem = (id: string) => {
			const fields = [...value];
			const updatedFields = fields.filter(item => item.id !== id);
			setMobileFormData(updatedFields);
			setDesktopFormData(updatedFields);
			setFormData(updatedFields);
		};
		return (
			<div className='max-w-full py-6'>
				{value.map((item: InspectionFormTemplate['form_fields'][number], index: number) => (
					<Card key={index} className='mb-4 shadow-sm'>
						<CardContent className='space-y-4 py-4'>
							<div className='flex items-center justify-between'>
								<div className='text-sm font-medium text-gray-500'>S.No: {index + 1}</div>
								<Button
									variant='ghost'
									className='cursor-pointer'
									onClick={() => handleDeleteMobileFieldItem(item.id)}
								>
									<TrashIcon className='h-5 w-5 text-gray-500' />
								</Button>
							</div>

							<div>
								<label className='mb-1 block text-sm font-medium text-gray-700'>Title</label>
								<Input
									type='text'
									placeholder='Title'
									value={item.title}
									name='title'
									onChange={e => handleHeaderChange(item, e)}
								/>
							</div>

							<div>
								<label className='mb-1 block text-sm font-medium text-gray-700'>Description</label>
								<Textarea
									placeholder='Description'
									value={item.details}
									name='details'
									className='w-full'
									rows={4}
									onChange={e => handleHeaderChange(item, e)}
								/>
							</div>

							<div>
								<label className='mb-1 block text-sm font-medium text-gray-700'>Status</label>
								{radioFieldsType.includes(item.responseType) && (
									<div className='flex flex-wrap gap-2 capitalize'>
										{radioFields(item.responseType, item)}
									</div>
								)}

								{item.responseType === 'text' && (
									<Input
										type='text'
										placeholder='Enter text'
										value={item.value}
										onChange={e => handleChange(item, e)}
									/>
								)}

								{item.responseType === 'number' && (
									<Input
										type='number'
										placeholder='Enter number'
										value={item.value}
										onChange={e => handleChange(item, e)}
									/>
								)}

								{item.responseType === 'date' && (
									<Input type='date' value={item.value} onChange={e => handleChange(item, e)} />
								)}

								{item.responseType === 'signature' && (
									<Input
										type='text'
										placeholder='Enter signature'
										value={item.value}
										onChange={e => handleChange(item, e)}
									/>
								)}
							</div>

							<div>
								<label className='mb-1 block text-sm font-medium text-gray-700'>Attachment</label>
								{item.requirePhoto === 'required' || item.requirePhoto === 'optional' ? (
									!item?.attachment ? (
										<Input
											type='file'
											className='w-full'
											onChange={e => handleFileChange(item, e)}
										/>
									) : (
										<div className='flex flex-col gap-2 rounded-md border border-gray-200 p-2'>
											<div className='flex items-center gap-2 text-sm text-gray-600'>
												<FileIcon className='h-4 w-4' />
												<span className='truncate' title={item?.attachment?.filename}>
													{item?.attachment?.filename}
												</span>
											</div>
											<div className='flex items-center gap-2'>
												{item?.attachment?.path?.includes('/') && (
													<a
														href={`/download-from-s3?key=${encodeURIComponent(item?.attachment?.url)}`}
														target='_blank'
														rel='noreferrer'
														download
													>
														<DownloadIcon className='h-4 w-4 text-gray-500 hover:text-primary' />
													</a>
												)}
												<button
													type='button'
													onClick={() => {
														const updatedFormData = formData.findIndex(
															data => data.id.toString() === item.id.toString()
														);
														if (updatedFormData !== -1) {
															formData[updatedFormData].attachment = null;
															setFormData([...formData]);
														}
													}}
													className='text-red-500 hover:text-red-700 focus:outline-none'
												>
													<Trash2Icon className='h-4 w-4' />
												</button>
											</div>
										</div>
									)
								) : (
									<span className='text-gray-500'>-</span>
								)}
							</div>
						</CardContent>
					</Card>
				))}
				{enabledCustomFields && customFieldMobileComponent(value.length + 1)}
				<div className='mt-6 flex flex-col gap-4 sm:flex-row sm:justify-between'>
					{enabledCustomFields ? (
						<div className='flex justify-end gap-1'>
							<Button
								className='flex cursor-pointer justify-end gap-2'
								variant='ghost'
								onClick={handleAddNewCustomField}
							>
								<Check className='h-10 w-10 text-primary' />
							</Button>
							<Button
								className='flex cursor-pointer justify-end gap-2'
								variant='ghost'
								onClick={handleRemoveCustomField}
							>
								<CircleX className='h-10 w-10 text-primary' />
							</Button>
						</div>
					) : (
						<Button className='flex justify-end gap-2' variant='ghost' onClick={handleAddNewCustomField}>
							<Plus className='h-10 w-10 cursor-pointer text-primary' />
							<span className='text-primary'>Add New</span>
						</Button>
					)}
				</div>
				<div className='mt-6 flex flex-col gap-4 sm:flex-row sm:justify-between'>
					<div className='flex w-full items-center gap-2'>
						<label className='text-sm font-medium text-gray-700'>Signature:</label>
						<Input
							type='text'
							placeholder='Enter signature'
							name='signature'
							value={signature}
							onChange={e => setSignature(e.target.value)}
							className='w-full'
						/>
					</div>

					<Button variant='ghost' className='flex items-center gap-2 self-start' onClick={handleDownload}>
						<Download className='h-5 w-5' />
						<span className='text-sm'>Export to PDF</span>
					</Button>
				</div>
			</div>
		);
	};

	return (
		<div className='mx-auto w-full max-w-full'>
			<div className='grid grid-cols-1 gap-y-8 pt-6'>
				<div className='flex items-start justify-between px-4'>
					<div className='flex-1'>
						<h2 className='flex items-center text-lg font-semibold text-gray-900'>
							{formFields.name}
							<Badge className='ml-2'>{formFields.type}</Badge>
						</h2>
						<p className='mt-1 text-sm text-gray-600'>{formFields?.description}</p>
					</div>

					<Link href='/project-management/inspections' className='ml-4'>
						<button className='text-gray-600 hover:text-gray-900'>
							<XIcon size={25} />
						</button>
					</Link>
				</div>

				{isMobile ? mobileView(mobileFormData) : desktopTabView(desktopFormData)}
			</div>

			<div className='flex flex-col items-center justify-end gap-3 px-4 pb-6 sm:flex-row'>
				<Button
					variant='outline'
					className='w-full sm:w-auto'
					onClick={() => router.get('/project-management/inspections')}
				>
					Cancel
				</Button>
				<Button variant='default' className='w-full sm:w-auto' onClick={handleSubmit} disabled={loading}>
					{loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
					{loading
						? formFields.id
							? 'Updating...'
							: 'Creating...'
						: formFields.id
							? 'Update Inspection'
							: 'Create Inspection'}
				</Button>
			</div>
		</div>
	);
}
