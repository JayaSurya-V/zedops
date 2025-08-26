import React, { useState, useEffect } from 'react';
import { AppInputField } from '@/components/A_shared/AppInputField';
import { Calendar } from '@/components/ui/calendar';
import { XIcon, Loader2, SquareArrowOutUpRight, CalendarIcon, RefreshCcw, Trash, Plus } from 'lucide-react';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import { AppSelectField } from '@/components/A_shared/AppSelectField';
import { Link, router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import DynamicFormFields from '@/components/A_people-management/directory/form/DynamicFormFields';
import axios from 'axios';
import { z } from 'zod';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button, Input } from '@/components/ui';
import { format, isBefore, addDays, subDays, parseISO, isValid } from 'date-fns';
import MapPicker from '@/components/A_project-management/create-edit-project/MapPicker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { TrashIcon } from '@heroicons/react/24/solid';

const projectSchema = z.object({
	projectId: z.string().min(1, 'Project ID is required'),
	projectName: z.string().min(1, 'Project name is required'),
	projectStatus: z.string().min(1, 'Project status is required'),
	projectType: z.string().min(1, 'Project type is required'),
	customer: z.string().min(1, 'Client is required'),
});
interface Currency {
	id: number | null;
	code: string;
	name: string;
	flag: string;
	symbol: string;
}

export default function CreateEditProjectForm({ project }: { project?: any }) {
	const [enabled, setEnabled] = useState({
		isSubmitting: false,
		isFormEnabled: false,
	});
	const [numberOfLocations, setNumberOfLocations] = useState(project?.project_locations?.length || 0);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [formData, setFormData] = useState({
		projectId: project?.project_id || null,
		projectName: project?.project_name,
		projectStatus: project?.status || '',
		projectType: project?.type || '',
		customer: project?.customer?.id.toString() || '',
		projectValue: project?.project_value || '',
		// location: project?.project_location?.location || '',
		// city: project?.project_location?.city || '',
		// state: project?.project_location?.state || '',
		// country: project?.project_location?.country || '',
		dynamic_values: project?.dynamic_values,
		currency_id: project?.currency_id,
		// lat: project?.project_location?.lat || '',
		// lng: project?.project_location?.lng || '',
		multipleLocations: project?.project_locations || [],
	});

	const [multipleLocations, setMultipleLocations] = useState<
		{ location: string; city: string; state: string; country: string }[]
	>(project?.project_locations || []);

	const [location, setLocation] = useState<{
		lat: number;
		lng: number;
		address: string;
	} | null>(null);

	const [dateRange, setDateRange] = useState<{
		from: Date | undefined;
		to: Date | undefined;
	}>({
		from: project?.start_date ? new Date(project.start_date + 'T00:00:00') : undefined,
		to: project?.end_date ? new Date(project.end_date + 'T00:00:00') : undefined,
	});
	const [formFields, setFormFields] = useState([]);
	const [customers, setCustomers] = useState([]);
	const [isCustomersLoading, setIsCustomersLoading] = useState(false);
	const [currencies, setCurrencies] = useState<Currency[]>([]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
		if (project?.project_id) {
			setEnabled(prev => ({ ...prev, isFormEnabled: true }));
		} else {
			validateField(name, value);
		}
	};

	const enabledForm = () => project?.project_id && setEnabled(prev => ({ ...prev, isFormEnabled: true }));

	const validateForm = () => {
		try {
			projectSchema.parse(formData);
			setErrors({});
			return true;
		} catch (error) {
			if (error instanceof z.ZodError) {
				const newErrors: Record<string, string> = {};
				error.errors.forEach(err => {
					if (err.path) {
						newErrors[err.path[0]] = err.message;
					}
				});
				setErrors(newErrors);
			}
			return false;
		}
	};

	const validateMultipleLocationsChange = (index: number, location: (typeof multipleLocations)[number]) => {
		setEnabled(prev => ({ ...prev, isFormEnabled: true }));
		try {
			const fieldSchema = z.object({
				location: z.string().min(1, 'Location is required'),
			});
			fieldSchema.parse(location);
			setErrors(prev => ({
				...prev,
				[`multipleLocations.${index}.location`]: '',
			}));
		} catch (error) {
			if (error instanceof z.ZodError) {
				setErrors(prev => ({
					...prev,
					[`multipleLocations.${index}.location`]: error.errors[0].message,
				}));
				setEnabled(prev => ({ ...prev, isFormEnabled: false }));
			}
		}
	};

	const validateMultipleLocations = () => {
		multipleLocations.forEach((location, index) => {
			if (!location.location || (location.city && !location?.location)) {
				setErrors(prev => ({
					...prev,
					[`multipleLocations.${index}.location`]: 'Location is required',
				}));
				return false;
			}
		});
		return true;
	};

	const validateField = (name: string, value: string) => {
		setEnabled(prev => ({ ...prev, isFormEnabled: true }));
		try {
			const fieldSchema = projectSchema.shape[name as keyof typeof projectSchema.shape];
			if (fieldSchema) {
				fieldSchema.parse(value);
				setErrors(prev => ({ ...prev, [name]: '' }));
			}
		} catch (error) {
			if (error instanceof z.ZodError) {
				setErrors(prev => ({ ...prev, [name]: error.errors[0].message }));
				setEnabled(prev => ({ ...prev, isFormEnabled: false }));
			}
		}
	};

	const handleSubmit = () => {
		if (!validateForm() || !validateMultipleLocations()) {
			Toast.error('Please fill in all required fields correctly');
			return;
		}
		if (multipleLocations.length > 0) {
			formData['multipleLocations'] = multipleLocations;
		}
		router.post(
			route('projects-store'),
			{
				...formData,
				startDate: dateRange.from ? format(dateRange.from, 'yyyy-MM-dd') : null,
				endDate: dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : null,
			},
			{
				onBefore: () => {
					setEnabled({ isSubmitting: true, isFormEnabled: true });
				},
				onSuccess: () => {
					Toast.success('Project created successfully');
					setTimeout(() => {
						router.get(route('all-projects'));
					}, 400);
				},
				onError: errors => {
					Toast.error(Object.values(errors)[0] || 'Failed to create project');
				},
				onFinish: () => {
					setEnabled({ isSubmitting: false, isFormEnabled: false });
				},
			}
		);
	};

	const handleUpdate = () => {
		if (!validateForm() || !validateMultipleLocations()) {
			Toast.error('Please fill in all required fields correctly');
			return;
		}
		if (multipleLocations.length > 0) {
			formData['multipleLocations'] = multipleLocations;
		}
		router.post(
			route('update-project', { id: project?.id }),
			{
				...formData,
				startDate: dateRange.from ? format(dateRange.from, 'yyyy-MM-dd') : null,
				endDate: dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : null,
			},
			{
				onBefore: () => {
					setEnabled({ isSubmitting: true, isFormEnabled: true });
				},
				onSuccess: () => {
					Toast.success('Project updated successfully');
					setTimeout(() => {
						router.get(route('all-projects'));
					}, 100);
				},
				onError: errors => {
					Toast.error(Object.values(errors)[0] || 'Failed to update project');
				},
				onFinish: () => {
					setEnabled({ isSubmitting: false, isFormEnabled: false });
				},
			}
		);
	};

	useEffect(() => {
		const fetchFormFields = async () => {
			try {
				const res = await axios.get('/dynamic-forms/project_form');
				setFormFields(res.data.form_fields ? JSON.parse(res.data.form_fields) : []);
			} catch (error) {
				console.error('Error fetching form fields:', error);
			}
		};

		fetchFormFields();

		if (customers.length === 0) {
			fetchCustomers().then(data => {
				setCustomers(data);
			});
		}
	}, [project]);

	const getAllCurrencies = async () => {
		try {
			const response = await axios.get(`/currency/all?project_id=${project?.id}`);
			if (response.data && response.data.currency) {
				setCurrencies(response.data.currency);
			}
		} catch (error) {
			Toast.error('Failed to fetch currencies');
			return [];
		}
	};

	useEffect(() => {
		getAllCurrencies();
	}, []);

	const fetchCustomers = async () => {
		setIsCustomersLoading(true);
		try {
			const res = await axios.get('/all-customers');
			return res.data.customers;
		} catch (error) {
			console.error('Error fetching customers:', error);
			return [];
		} finally {
			setIsCustomersLoading(false);
		}
	};

	return (
		<div className='mx-auto w-[100%]'>
			<div className='pb-4 pt-6'>
				<div className='flex items-center justify-between px-4 sm:px-0'>
					<div>
						<h2 className='text-lg font-semibold text-gray-900'>
							{project?.project_id ? 'Edit' : 'Create'} Project
						</h2>
						<p className='mt-1 text-sm text-gray-600'>
							{project?.project_id
								? 'Update the project details below to modify the existing project.'
								: 'Enter the project details below to create a new project.'}
						</p>
					</div>
					<Link href={'/project-management/all-projects'}>
						<button className='mt-1 text-gray-600 hover:text-gray-900'>
							<XIcon size={25} />
						</button>
					</Link>
				</div>

				<div className='py-8'>
					<form className='space-y-6'>
						<div className='grid grid-cols-2 gap-6 md:grid-cols-2'>
							<Card className='p-6 shadow-md'>
								<CardContent className='grid grid-cols-1 gap-4 sm:grid-cols-6'>
									<div className='sm:col-span-3'>
										<AppInputField
											id={'projectId'}
											label={'Project Id'}
											value={formData.projectId}
											onChange={handleChange}
											error={errors.projectId}
											required
										/>
									</div>

									<div className='sm:col-span-3'>
										<AppInputField
											id={'projectName'}
											label={'Project Name'}
											value={formData.projectName}
											onChange={handleChange}
											error={errors.projectName}
											required
										/>
									</div>

									<div className='col-span-full'>
										<AppSelectField
											id='projectStatus'
											label='Project Status'
											placeholder='Select Project Status'
											options={[
												{ label: 'Ongoing', value: 'on_going' },
												{ label: 'Bidding', value: 'bidding' },
												{ label: 'On Hold', value: 'on_hold' },
												{ label: 'Completed', value: 'completed' },
												{ label: 'Others', value: 'others' },
											]}
											value={formData.projectStatus}
											onChange={handleChange}
											error={errors.projectStatus}
											required
										/>
									</div>

									<div className='sm:col-span-3'>
										<AppInputField
											id={'projectValue'}
											type='number'
											label={'Project Value'}
											value={formData.projectValue}
											onChange={handleChange}
											error={errors.projectValue}
											required
										/>
									</div>
									<div className='sm:col-span-3'>
										<Label className='ml-1'>
											Select Currency <span className='text-red-500'>*</span>
										</Label>
										<Select
											value={formData?.currency_id?.toString()}
											onValueChange={value => {
												setFormData(prev => ({
													...prev,
													currency_id: Number(value),
												}));
												setEnabled(prev => ({
													...prev,
													isFormEnabled: true,
												}));
											}}
										>
											<SelectTrigger
												className={`mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900 ${errors.id ? 'border-red-500' : ''}`}
											>
												<SelectValue placeholder='Select Currency' />
											</SelectTrigger>
											<SelectContent>
												{currencies?.map(currency => (
													<SelectItem
														key={currency?.id}
														value={currency?.id?.toString() || ''}
													>
														{currency?.flag} &nbsp; {currency?.name}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>

									{/* <div className='col-span-full'>
										<AppInputField
											id={`location`}
											label={'Location'}
											value={formData.location}
											onChange={handleChange}
											error={errors.location}
										/>
									</div>

									<div className='sm:col-span-2 sm:col-start-1'>
										<AppInputField id={`city`} label={'City'} value={formData.city} onChange={handleChange} />
									</div>

									<div className='sm:col-span-2'>
										<AppInputField id={`state`} label={'State'} value={formData.state} onChange={handleChange} />
									</div>

									<div className='sm:col-span-2'>
										<AppInputField
											id={`country`}
											label={'Country'}
											value={formData.country}
											onChange={handleChange}
											error={errors.country}
										/>
									</div> */}

									<div className='col-span-6'>
										<DynamicFormFields
											formFields={
												project?.id ? JSON.parse(formData?.dynamic_values || '[]') : formFields
											}
											formData={formData}
											handleChange={handleChange}
										/>
									</div>
								</CardContent>
							</Card>
							<Card className='p-6 shadow-md'>
								<CardContent className='grid grid-cols-1 gap-4 sm:grid-cols-6'>
									<div className='sm:col-span-3'>
										<Label className='block text-xs font-medium text-gray-800'>Start Date</Label>
										<div className='mt-2'>
											<Popover>
												<PopoverTrigger asChild>
													<Button variant='outline' className='w-full justify-start'>
														<CalendarIcon className='mr-2 h-4 w-4' />
														{dateRange.from
															? format(dateRange.from, 'PPP')
															: 'Select start date'}
													</Button>
												</PopoverTrigger>
												<PopoverContent className='w-auto p-0'>
													<Calendar
														mode='single'
														selected={dateRange.from}
														onSelect={startDate => {
															setDateRange(prev => ({
																...prev,
																from: startDate,
															}));
															enabledForm();
														}}
														initialFocus
														numberOfMonths={2}
														defaultMonth={dateRange.from}
													/>
												</PopoverContent>
											</Popover>
										</div>
									</div>
									<div className='sm:col-span-3'>
										<Label className='block text-xs font-medium text-gray-800'>End Date</Label>
										<div className='mt-2'>
											<Popover>
												<PopoverTrigger asChild>
													<Button variant='outline' className='w-full justify-start'>
														<CalendarIcon className='mr-2 h-4 w-4' />
														{dateRange.to ? format(dateRange.to, 'PPP') : 'Select end date'}
													</Button>
												</PopoverTrigger>
												<PopoverContent className='w-auto p-0'>
													<Calendar
														mode='single'
														selected={dateRange.to}
														onSelect={date => {
															setDateRange(prev => ({
																...prev,
																to: date,
															}));
															setEnabled(prev => ({
																...prev,
																isFormEnabled: true,
															}));
														}}
														disabled={date => {
															if (!dateRange.from) return false;
															return isBefore(date, dateRange.from);
														}}
														initialFocus
														numberOfMonths={2}
														defaultMonth={dateRange.to}
													/>
												</PopoverContent>
											</Popover>
										</div>
									</div>

									<div className='col-span-full'>
										<AppSelectField
											id='projectType'
											label='Project Type'
											placeholder='Select Project Type'
											options={[
												{ label: 'Residential', value: 'Residential' },
												{ label: 'Commercial', value: 'Commercial' },
												{ label: 'Factory', value: 'Factory' },
												{ label: 'Infrastructure', value: 'Infrastructure' },
												{ label: 'Public Works', value: 'Public Works' },
												{ label: 'Multi/Mixed Use', value: 'Multi/Mixed Use' },
												{ label: 'Lead', value: 'Lead' },
												{ label: 'Time & Material', value: 'Time & Material' },
												{ label: 'Substation', value: 'Substation' },
											]}
											value={formData.projectType}
											onChange={handleChange}
											error={errors.projectType}
											required
										/>
									</div>

									<div className='col-span-full'>
										<div className='flex items-center justify-between'>
											<label
												htmlFor='customer'
												className='block text-xs font-medium text-gray-900'
											>
												Select Client <span className='text-red-500'>*</span>
											</label>
											<div className='flex space-x-6'>
												<div className='flex'>
													<a
														href={'/people-management/directory-list/clients'}
														target='_blank'
													>
														<span className='text-xs font-medium text-blue-700'>
															Add New Client
														</span>
													</a>
													<SquareArrowOutUpRight className='ml-2 mt-2 size-3 text-blue-700' />
												</div>

												<div className='flex'>
													<div>
														<span className='text-xs font-medium text-blue-700'>
															Refresh
														</span>
													</div>
													<RefreshCcw
														onClick={() => {
															fetchCustomers().then(data => {
																setCustomers(data);
															});
														}}
														className={`ml-2 mt-2 size-3 text-blue-700 ${isCustomersLoading ? 'animate-spin' : ''}`}
													/>
												</div>
											</div>
										</div>
										<div className='mt-2'>
											<select
												id='customer'
												name='customer'
												value={formData.customer || ''}
												onChange={handleChange}
												className='focus:none block w-full appearance-none rounded-md bg-white py-2.5 pl-3 pr-8 text-sm text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:border-gray-300 focus:ring-0'
												// onFocus={() => {
												// 	if (customers.length === 0) {
												// 		fetchCustomers().then(data => {
												// 			setCustomers(data);
												// 		});
												// 	}
												// }}
											>
												{!formData.customer && (
													<option value='' disabled hidden>
														Select Client
													</option>
												)}
												{isCustomersLoading && (
													<option disabled value=''>
														Loading ...
													</option>
												)}
												{customers?.map((option: any, index: any) => (
													<option key={index} value={option.id}>
														{option.name}
													</option>
												))}
											</select>
											{errors.customer && (
												<p className='mt-1 text-xs text-red-500'>{errors.customer}</p>
											)}
										</div>
									</div>
									{/* <div className='col-span-full px-8'>
										{location && (
											<>
												<div className='text-sm text-gray-500'>
													<strong>Note:</strong> The selected location may not always provide accurate city, state, and
													country information. Please review before submitting.
												</div>
												<hr />
											</>
										)}
									</div>
									<div className='col-span-full px-6'>
										<div className='space-y-6'>
											<h1 className='text-lg font-semibold'>Select a Location</h1>

											<div className='relative h-[400px] w-full overflow-hidden rounded-xl shadow'>
												<div className='absolute inset-0 z-0'>
													<MapPicker
														onLocationSelect={value => {
															setFormData({
																...formData,
																lat: value.lat,
																lng: value.lng,
																location: value.address,
																city: value.address.split(',').slice(-4)[0].trim(),
																state: value.address.split(',').slice(-3)[0].trim(),
																country: value.address.split(',').slice(-1)[0].trim(),
															});
															setEnabled(prev => ({ ...prev, isFormEnabled: true }));
															setLocation(value);
														}}
													/>
												</div>
											</div>

											{formData.lat && formData.lng && formData.location && (
												<div className='relative z-10 mt-4'>
													<p>
														<strong>Latitude:</strong> {formData.lat}
													</p>
													<p>
														<strong>Longitude:</strong> {formData.lng}
													</p>
													<p>
														<strong>Address:</strong> {formData.location}
													</p>
												</div>
											)}
										</div>
									</div> */}
								</CardContent>
							</Card>
						</div>
						<Card className='p-6 shadow-md'>
							<div className=''>
								<div className='flex border-b'>
									<div className='px-6 py-3'>
										<div className='text-base font-bold text-gray-700'>Add Site Locations</div>
										<span className='text-xs'>
											If this project is happening in multiple locations, add more locations here
										</span>
									</div>

									<div className='my-auto ml-auto mr-6 space-x-2'>
										<Plus
											onClick={() => setNumberOfLocations(numberOfLocations + 1)}
											className='mr-2 h-4 w-4 cursor-pointer'
										/>
									</div>
								</div>

								{Array.from({ length: numberOfLocations }).map((_, i) => (
									<div key={i} className='bg-white'>
										<div className='px-6 py-3'>
											<div className='grid grid-cols-12 gap-4 py-5'>
												<div className='col-span-5'>
													<div className={'ml-1 pb-2 text-sm font-semibold'}>
														Location <strong className='text-destructive'>*</strong>
													</div>
													<Input
														placeholder='Enter Location'
														value={multipleLocations[i]?.location || ''}
														onChange={e => {
															const updatedLocations = [...multipleLocations];
															updatedLocations[i] = {
																...updatedLocations[i],
																location: e.target.value,
															};
															validateMultipleLocationsChange(i, updatedLocations[i]);
															setMultipleLocations(updatedLocations);
															enabledForm();
														}}
														className='w-full'
													/>
													{errors[`multipleLocations.${i}.location`] && (
														<p className='mt-1 text-xs text-red-500'>
															{errors[`multipleLocations.${i}.location`]}
														</p>
													)}
												</div>

												<div className='col-span-2'>
													<div className={'ml-1 pb-2 text-sm font-semibold'}>City</div>
													<Input
														placeholder='Enter City'
														value={multipleLocations[i]?.city || ''}
														onChange={e => {
															const updatedLocations = [...multipleLocations];
															updatedLocations[i] = {
																...updatedLocations[i],
																city: e.target.value,
															};
															setMultipleLocations(updatedLocations);
															enabledForm();
														}}
														className='w-full'
													/>
												</div>

												<div className='col-span-2'>
													<div className={'ml-1 pb-2 text-sm font-semibold'}>State</div>
													<Input
														placeholder='Enter State'
														value={multipleLocations[i]?.state || ''}
														onChange={e => {
															const updatedLocations = [...multipleLocations];
															updatedLocations[i] = {
																...updatedLocations[i],
																state: e.target.value,
															};
															setMultipleLocations(updatedLocations);
															enabledForm();
														}}
														className='w-full'
													/>
												</div>

												<div className='col-span-2'>
													<div className={'ml-1 pb-2 text-sm font-semibold'}>Country</div>
													<Input
														placeholder='Enter Country'
														value={multipleLocations[i]?.country || ''}
														onChange={e => {
															const updatedLocations = [...multipleLocations];
															updatedLocations[i] = {
																...updatedLocations[i],
																country: e.target.value,
															};
															setMultipleLocations(updatedLocations);
															enabledForm();
														}}
														className='w-full'
													/>
												</div>

												<div className='col-span-1 m-auto flex'>
													<TrashIcon
														onClick={() => {
															setNumberOfLocations(numberOfLocations - 1);
															setMultipleLocations(
																multipleLocations.filter((_, index) => index !== i)
															);
															enabledForm();
														}}
														className='my-auto mt-6 h-5 w-5 cursor-pointer text-gray-500 hover:text-gray-600'
													/>
												</div>
											</div>
										</div>
									</div>
								))}
							</div>
						</Card>
					</form>

					<div className='flex items-center justify-end gap-x-3 border-t border-gray-900/10 px-4 py-4 sm:px-8'>
						<AppOutlineButton
							title={'Cancel'}
							onClick={() => router.get(`/project-management/all-projects`)}
						/>
						<AppButtonSolid
							title={
								enabled?.isSubmitting
									? project?.project_id
										? 'Updating...'
										: 'Creating...'
									: project?.project_id
										? 'Update Project'
										: 'Create Project'
							}
							onClick={project?.project_id ? handleUpdate : handleSubmit}
							disabled={!enabled?.isFormEnabled}
							className={`${!enabled?.isFormEnabled ? 'opacity-50' : ''}`}
						>
							{enabled?.isSubmitting && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
						</AppButtonSolid>
					</div>
				</div>
			</div>
		</div>
	);
}
