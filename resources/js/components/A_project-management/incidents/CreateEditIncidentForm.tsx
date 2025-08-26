import React, { useEffect, useState } from 'react';
import { AppInputField } from '@/components/A_shared/AppInputField';
import { CalendarIcon, XIcon, FileIcon, Trash2Icon, DownloadIcon, Loader2 } from 'lucide-react';
import { AppSelectField } from '@/components/A_shared/AppSelectField';
import { Link, router, usePage } from '@inertiajs/react';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import SelectContactsWLList from '@/components/A_daily-logs/people/SelectContactsWLList';
import AppTimePickerOutline from '@/components/A_shared/AppTimePickerOutline';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button, Input } from '@/components/ui';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PROJECTS } from '@/constants/projects.constants';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { CardTitle } from '@/components/ui/card';
import { Person, Project } from '@/interface/projectmanagement.interface';
import { Toast } from '@/utils/toast';
import { useIncidentStore } from '@/stores';
import { Incident } from '@/interface/incident.interface';
import { incidentFormSchema, type IncidentFormData } from '@/validationSchema/IncidentValidation';
import { z, ZodError } from 'zod';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

// Using Person interface from projectmanagement.interface.ts

interface FormData {
	project_id: string | number;
	incident_name: string;
	status: string;
	recordable: number | boolean;
	attachments: string;
	incident_date: string | Date;
	incident_time: string;
	incident_location: string;
	illness_injury_type: string;
	date_of_hire: string | Date;
	injury_description: string;
	activity_prior: string;
	incident_recount: string;
	body_effect: string;
	harm_source: string;
	treated_in_er: boolean;
	hospitalized: boolean;
	incident_outcome: string;
	days_away_from_work: string | number;
	job_transfer_days: string | number;
	date_of_death: string | Date;
}
function formatDateToYMD(date: Date | string | undefined): string {
	if (!date) return '';
	const d = new Date(date);
	return format(d, 'yyyy-MM-dd'); // PostgreSQL-friendly format
}

export default function CreateEditIncidentForm({ project, incident }: { project: Project[]; incident?: Incident }) {
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const isReadOnly = auth.user.permissions.includes('incident.read-only');
	const [openAssignedToDrawer, setOpenAssignedToDrawer] = useState(false);
	const [date, setDate] = useState<Date | undefined>(
		incident?.incident_date ? new Date(incident?.incident_date) : new Date()
	);
	const [hireDate, setHireDate] = useState<Date | undefined>(new Date());
	const [selectedTime, setSelectedTime] = useState<string>('');
	const { incidentPeople, setIncidentPeople } = useIncidentStore();
	const [deathDate, setDeathDate] = useState<Date | undefined>(new Date());
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [isLoading, setIsLoading] = useState({
		submit: false,
		fileUpload: false,
	});
	const [signature, setSignature] = useState(incident?.signature || '');

	// For new file attachments
	const [newAttachments, setNewAttachments] = useState<File[]>([]);
	// For existing attachments in edit mode
	const [existingAttachments, setExistingAttachments] = useState<
		{ path: string; filename: string; url: string; size: number; mime_type: string }[]
	>(() => {
		if (!incident?.attachments) return [];

		try {
			// Check if it's already an array (might be pre-parsed by the backend)
			if (Array.isArray(incident.attachments)) {
				return incident.attachments;
			}

			// Try to parse the JSON string
			const parsed = JSON.parse(incident.attachments);
			return Array.isArray(parsed) ? parsed : [];
		} catch (error) {
			console.error('Error parsing attachments:', error);
			// If it's a URL string that's not JSON, put it in an array
			return typeof incident.attachments === 'string' ? [incident.attachments] : [];
		}
	});

	const [formData, setFormData] = useState<FormData>({
		project_id: incident?.project_id || '',
		incident_name: incident?.incident_name || '',
		status: incident?.status || 'No',
		recordable: Boolean(incident?.recordable) || 0,
		attachments: incident?.attachments || '',
		incident_date: incident?.incident_date || new Date().toISOString(),
		incident_time: incident?.incident_time || format(new Date(), 'hh:mm a'),
		incident_location: incident?.incident_location || '',
		illness_injury_type: incident?.illness_injury_type || '',
		date_of_hire: incident?.date_of_hire || new Date().toISOString(),
		injury_description: incident?.injury_description || '',
		activity_prior: incident?.activity_prior || '',
		incident_recount: incident?.incident_recount || '',
		body_effect: incident?.body_effect || '',
		harm_source: incident?.harm_source || '',
		treated_in_er: incident?.treated_in_er || false,
		hospitalized: incident?.hospitalized || false,
		incident_outcome: incident?.incident_outcome || '',
		days_away_from_work: incident?.days_away_from_work || 0,
		job_transfer_days: incident?.job_transfer_days || 0,
		date_of_death: incident?.date_of_death || '',
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormData(prevData => ({
			...prevData,
			[name]: value,
		}));
		validateField(name, value);
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			setIsLoading(prev => ({ ...prev, fileUpload: true }));
			setNewAttachments(Array.from(e.target.files));
			setIsLoading(prev => ({ ...prev, fileUpload: false }));
		}
	};

	const validateField = (name: string, value: string) => {
		try {
			const fieldSchema = incidentFormSchema.shape[name as keyof typeof incidentFormSchema.shape];
			if (fieldSchema) {
				fieldSchema.parse(value);
				setErrors(prev => ({ ...prev, [name]: '' }));
			}
		} catch (error) {
			if (error instanceof z.ZodError) {
				setErrors(prev => ({ ...prev, [name]: error.errors[0].message }));
			}
		}
	};

	// Function to remove an existing attachment
	const removeExistingAttachment = (indexToRemove: number) => {
		setExistingAttachments(prevAttachments => prevAttachments.filter((_, index) => index !== indexToRemove));
	};

	// Function to remove a new attachment
	const removeNewAttachment = (indexToRemove: number) => {
		setNewAttachments(prevAttachments => prevAttachments.filter((_, index) => index !== indexToRemove));
	};

	const handleSubmit = async () => {
		setIsLoading(prev => ({ ...prev, submit: true }));
		const url = incident?.id
			? `/project-management/incidents/edit/${incident?.id}`
			: '/project-management/incidents/store';
		try {
			const parsedData = incidentFormSchema.parse(formData);
			const formDataToSend = new FormData();

			// Format dates properly before sending

			// Create a copy of formData with formatted dates
			const formattedData = {
				...parsedData,
				incident_date: formatDateToYMD(date),
				date_of_hire: formatDateToYMD(hireDate),
				date_of_death: formData.date_of_death ? formatDateToYMD(deathDate) : '',
				// Format time to 24-hour format
				incident_time: formData.incident_time,
				signature,
				treated_in_er: formData.treated_in_er,
				hospitalized: formData.hospitalized,
			};

			// Add form fields to FormData
			Object.entries(formattedData).forEach(([key, value]) => {
				if (value !== null) {
					formDataToSend.append(key, Array.isArray(value) ? JSON.stringify(value) : value.toString());
				}
			});

			// Add employee IDs
			formDataToSend.append(
				'employee_ids',
				JSON.stringify(incidentPeople?.people?.map(person => person.id) || [])
			);

			// Add existing attachments that weren't removed
			formDataToSend.append('existingAttachments', JSON.stringify(existingAttachments));

			// Add new file attachments
			newAttachments.forEach((file, index) => {
				formDataToSend.append(`attachments[${index}]`, file);
			});

			router.post(url, formDataToSend, {
				onSuccess: () => {
					Toast.success('Incident ' + (incident?.id ? 'updated' : 'created') + ' successfully');
					router.visit('/project-management/incidents');
				},
				onError: error => {
					console.log(error);
					Toast.error(
						Object.values(error)[0] || 'Failed to ' + (incident?.id ? 'update' : 'create') + ' incident'
					);
				},
				onFinish: () => {
					setIsLoading(prev => ({ ...prev, submit: false }));
				},
			});
		} catch (error) {
			if (error instanceof z.ZodError) {
				const errorMap: Record<string, string> = {};
				error.errors.forEach(err => {
					if (err.path) {
						Toast.error(err.message);
						errorMap[err.path[0]] = err.message;
					}
				});
				setErrors(errorMap);
			}
			setIsLoading(prev => ({ ...prev, submit: false }));
		}
	};

	const handleTimeChange = (time: string) => {
		setSelectedTime(time);
		setFormData(prevData => ({
			...prevData,
			incident_time: time,
		}));
	};

	useEffect(() => {
		if (incident?.id) {
			setIncidentPeople({ people: incident?.peoples || [] });
		} else {
			setIncidentPeople({ people: [] });
		}
	}, [incident]);

	return (
		<div className='mx-auto mb-8 w-full max-w-4xl space-y-6'>
			<div className='max-w-7xl space-y-6 pt-6'>
				<div className='flex items-center justify-between px-4 sm:px-4'>
					<div>
						<h2 className='text-lg font-semibold text-gray-900'>Create Incident</h2>
						<p className='mt-1 text-sm text-gray-600'>Enter the incident details below.</p>
					</div>
					<Link href={'/project-management/incidents'}>
						<button className='mt-1 text-gray-600 hover:text-gray-900'>
							<XIcon size={25} />
						</button>
					</Link>
				</div>

				<form>
					<div className='grid grid-cols-1 gap-4'>
						<div className='bg-white px-4 py-6 shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl sm:p-8'>
							<div className={'mb-8 border-b pb-3 font-bold'}>Incident Case Info</div>

							<div className='grid grid-cols-3 gap-x-6 gap-y-8'>
								<div className='col-span-full'>
									<label className='block pl-1 text-xs font-medium text-gray-800'>
										Select Project
									</label>
									<Select
										value={formData.project_id.toString()}
										onValueChange={value => {
											setFormData(prevData => ({
												...prevData,
												project_id: value,
											}));
											validateField('project_id', value);
										}}
										name='project_id'
									>
										<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
											<SelectValue placeholder='Select project' />
										</SelectTrigger>
										<SelectContent>
											{project.map((project: Project) => (
												<SelectItem key={project.id} value={project?.id.toString()}>
													{project?.project_name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									{errors.project_id && (
										<div className='mt-1 text-sm text-red-500'>{errors.project_id}</div>
									)}
								</div>

								<div className=''>
									<label className='block pb-2 pl-1 text-xs font-medium text-gray-800'>
										Incident Name
									</label>
									<Input
										id='incident_name'
										name='incident_name'
										value={formData.incident_name}
										placeholder={'Enter Incident Name..'}
										onChange={handleChange}
									/>
									{errors.incident_name && (
										<div className='mt-1 text-sm text-red-500'>{errors.incident_name}</div>
									)}
								</div>

								<div className=''>
									<label className='block pl-1 text-xs font-medium text-gray-800'>
										Select Status
									</label>
									<Select
										onValueChange={value => {
											setFormData(prevData => ({
												...prevData,
												status: value,
											}));
											validateField('status', value);
										}}
										value={formData.status}
										name='status'
									>
										<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
											<SelectValue placeholder='Select Status' />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value={'Yes'}>Yes</SelectItem>
											<SelectItem value={'No'}>No</SelectItem>
										</SelectContent>
									</Select>
									{errors.status && <div className='mt-1 text-sm text-red-500'>{errors.status}</div>}
								</div>

								<div className='mx-auto'>
									<div className='m-auto mt-8 flex items-center space-x-2'>
										<label className='mr-3 block pl-1 text-xs font-medium text-gray-800'>
											Recordable
										</label>
										<Switch
											onCheckedChange={value =>
												setFormData((prevData: FormData) => ({
													...prevData,
													recordable: value ? 1 : 0,
												}))
											}
											checked={!!formData.recordable}
											name='recordable'
											id='airplane-mode'
										/>
									</div>
								</div>

								<div className='col-span-full'>
									<label className='block pl-1 text-xs font-medium text-gray-800'>Attachments</label>
									<Input
										type='file'
										id='attachments'
										name='attachments'
										className='mt-2'
										multiple
										onChange={handleFileChange}
										disabled={isLoading.fileUpload}
									/>

									{/* Display existing attachments with remove option */}
									{existingAttachments.length > 0 && (
										<div className='mt-4'>
											<h4 className='text-sm font-medium text-gray-700'>Existing Attachments</h4>
											<div className='mt-2 space-y-2'>
												{existingAttachments.map(
													(
														attachment: {
															path: string;
															filename: string;
															url: string;
															size: number;
															mime_type: string;
														},
														index: number
													) => (
														<div
															key={index}
															className='flex items-center justify-between rounded-md border border-gray-200 p-2'
														>
															<div className='flex items-center space-x-2 text-sm text-gray-600'>
																<FileIcon className='h-4 w-4' />
																<span>{attachment.filename}</span>
															</div>
															<a
																href={`/download-from-s3?key=${encodeURIComponent(attachment.url)}`}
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
													)
												)}
											</div>
										</div>
									)}

									{/* Display newly added attachments with remove option */}
									{newAttachments.length > 0 && (
										<div className='mt-4'>
											<h4 className='text-sm font-medium text-gray-700'>New Attachments</h4>
											<div className='mt-2 space-y-2'>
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
								</div>
							</div>
						</div>

						<div className='bg-white px-4 py-6 shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl sm:p-8'>
							<div className={'mb-8 border-b pb-3 font-bold'}>Incident Details</div>

							<div className='grid grid-cols-3 gap-x-6 gap-y-8'>
								<div className=''>
									<label className='block pl-1 text-xs font-medium text-gray-800'>
										Date of Incident
									</label>
									<div className='mt-2'>
										<Popover>
											<PopoverTrigger asChild>
												<Button variant='outline' className={'w-full'}>
													{date ? format(date, 'PPP') : 'Pick a date'}
													<CalendarIcon className='ml-2 h-4 w-4' />
												</Button>
											</PopoverTrigger>
											<PopoverContent className='w-auto p-0'>
												<Calendar
													mode='single'
													selected={date}
													onSelect={value => {
														setDate(value);
														setFormData((prevData: FormData) => ({
															...prevData,
															incident_date: value || '',
														}));
													}}
												/>
											</PopoverContent>
										</Popover>
									</div>
									{errors.incident_date && (
										<div className='mt-1 text-sm text-red-500'>{errors.incident_date}</div>
									)}
								</div>

								<div className=''>
									<label className='block pl-1 text-xs font-medium text-gray-800'>
										Time of Incident
									</label>
									<div className='mt-2'>
										<AppTimePickerOutline
											onTimeChange={handleTimeChange}
											existingTime={formData.incident_time}
										/>
									</div>
									{errors.incident_time && (
										<div className='mt-1 text-sm text-red-500'>{errors.incident_time}</div>
									)}
								</div>

								<div className=''>
									<label className='block pl-1 text-xs font-medium text-gray-800'>
										Select Illness/Injury Type
									</label>
									<Select
										onValueChange={value => {
											setFormData((prevData: FormData) => ({
												...prevData,
												illness_injury_type: value,
											}));
											validateField('illness_injury_type', value);
										}}
										value={formData.illness_injury_type}
									>
										<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
											<SelectValue placeholder='Select Illness/Injury Type' />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value={'Injury'}>Injury</SelectItem>
											<SelectItem value={'Skin Disorder'}>Skin Disorder</SelectItem>
											<SelectItem value={'Poisoning'}>Poisoning</SelectItem>
											<SelectItem value={'Hair Loss'}>Hearing Loss</SelectItem>
											<SelectItem value={'Respiratory Condition'}>
												Respiratory Condition
											</SelectItem>
											<SelectItem value={'Other Illness'}>Other Illness</SelectItem>
										</SelectContent>
									</Select>
									{errors.illness_injury_type && (
										<div className='mt-1 text-sm text-red-500'>{errors.illness_injury_type}</div>
									)}
								</div>

								<div className='col-span-full'>
									<label className='block pb-2 pl-1 text-xs font-medium text-gray-800'>
										Incident Location
									</label>
									<Input
										name='incident_location'
										value={formData.incident_location}
										placeholder={'Enter Incident Location..'}
										onChange={handleChange}
									/>
									{errors.incident_location && (
										<div className='mt-1 text-sm text-red-500'>{errors.incident_location}</div>
									)}
								</div>
							</div>
						</div>

						<div className='bg-white px-4 py-6 shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl sm:p-8'>
							<div className={'mb-8 border-b pb-3 font-bold'}>Incident Employee Info</div>

							<div className='grid grid-cols-2 gap-x-6 gap-y-8'>
								<div className='' onClick={() => setOpenAssignedToDrawer(true)}>
									<dt className='my-auto text-sm font-medium text-gray-900'>Assigned To</dt>
									<dd className='my-auto text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0'>
										<div className='flex items-center'>
											<div
												className='ml-2 mt-2 flex h-0 w-full rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0'
												aria-label='text'
											>
												{incidentPeople && incidentPeople.people.length > 0 ? (
													<>
														{incidentPeople.people
															.slice(0, 2)
															.map((employee, index: number) => (
																<div key={employee.id} className='flex'>
																	<div>{employee.name}</div>
																	{index <
																		Math.min(
																			incidentPeople.people.length - 1,
																			1
																		) && <span>&nbsp;&nbsp;•&nbsp;&nbsp;</span>}
																</div>
															))}
														{incidentPeople.people.length > 2 && (
															<span>&nbsp;+ {incidentPeople.people.length - 2} more</span>
														)}
													</>
												) : (
													<span className='text-gray-400'>Assign contacts..</span>
												)}
											</div>
										</div>
									</dd>
								</div>

								<div className=''>
									<label className='block pl-1 text-xs font-medium text-gray-800'>Date of Hire</label>
									<div className='mt-2'>
										<Popover>
											<PopoverTrigger asChild>
												<Button variant='outline' className={'w-full'}>
													{formData.date_of_hire
														? format(formData.date_of_hire, 'PPP')
														: 'Pick a date'}
													<CalendarIcon className='ml-2 h-4 w-4' />
												</Button>
											</PopoverTrigger>
											<PopoverContent className='w-auto p-0'>
												<Calendar
													mode='single'
													selected={hireDate}
													onSelect={value => {
														setHireDate(value);
														setFormData((prevData: FormData) => ({
															...prevData,
															date_of_hire: value || '',
														}));
													}}
												/>
											</PopoverContent>
										</Popover>
									</div>
									{errors.date_of_hire && (
										<div className='mt-1 text-sm text-red-500'>{errors.date_of_hire}</div>
									)}
								</div>
							</div>
						</div>

						<div className='bg-white px-4 py-6 shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl sm:p-8'>
							<div className={'mb-8 border-b pb-3 font-bold'}>Incident Investigation</div>

							<div className='grid grid-cols-2 gap-x-6 gap-y-8'>
								<div className='col-span-full'>
									<AppTextAreaField
										label='Description of Injury'
										id='injury_description'
										name='injury_description'
										value={formData.injury_description}
										onChange={handleChange}
									/>
									{errors.injury_description && (
										<div className='mt-1 text-sm text-red-500'>{errors.injury_description}</div>
									)}
									<div className='mt-2 pl-1 text-xs text-gray-500'>
										Briefly describe injury / illness, parts of body affected, & object / substance
										that directly injured or made person ill.. <br />
										Example: Second degree burn on right forearm from acetylene torch
									</div>
								</div>
								<div className='col-span-full'>
									<AppTextAreaField
										label='Activity Prior to Incident'
										id='activity_prior'
										name='activity_prior'
										value={formData.activity_prior}
										onChange={handleChange}
									/>
									{errors.activity_prior && (
										<div className='mt-1 text-sm text-red-500'>{errors.activity_prior}</div>
									)}
									<div className='mt-2 pl-1 text-xs text-gray-500'>
										Describe what the employee was doing just before the incident occurred.. <br />
										Examples: Spraying chlorine from hand sprayer, lifting box from shelf, etc.
									</div>
								</div>
								<div className='col-span-full'>
									<AppTextAreaField
										label='Recount of Incident'
										id='incident_recount'
										name='incident_recount'
										value={formData.incident_recount}
										onChange={handleChange}
									/>
									{errors.incident_recount && (
										<div className='mt-1 text-sm text-red-500'>{errors.incident_recount}</div>
									)}
									<div className='mt-2 pl-1 text-xs text-gray-500'>
										What happened? Describe how the injury or illness occurred.. <br />
										Examples: When ladder slipped on wet floor, worker fell from 5 feet, when
										chemical splashed, etc.
									</div>
								</div>
								<div className='col-span-full'>
									<AppTextAreaField
										label='Effect on Body'
										id='body_effect'
										name='body_effect'
										value={formData.body_effect}
										onChange={handleChange}
									/>
									{errors.body_effect && (
										<div className='mt-1 text-sm text-red-500'>{errors.body_effect}</div>
									)}
									<div className='mt-2 pl-1 text-xs text-gray-500'>
										Outline the part of the body that was affected and how it was affected.. <br />
										Examples: Strained Back, Chemical Burn on Right Hand, etc.
									</div>
								</div>
								<div className='col-span-full'>
									<AppTextAreaField
										label='Source of Harm'
										id='harm_source'
										name='harm_source'
										value={formData.harm_source}
										onChange={handleChange}
									/>
									{errors.harm_source && (
										<div className='mt-1 text-sm text-red-500'>{errors.harm_source}</div>
									)}
									<div className='mt-2 pl-1 text-xs text-gray-500'>
										What object or substance directly harmed the employee? <br />
										Examples: Concrete floor, chemical solvent, etc.
									</div>
								</div>
							</div>
						</div>

						<div className='bg-white px-4 py-6 shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl sm:p-8'>
							<div className={'mb-8 border-b pb-3 font-bold'}>Incident Outcome</div>

							<div className='grid grid-cols-3 gap-x-6 gap-y-8'>
								<div className=''>
									<label className='block pl-1 text-xs font-medium text-gray-800'>
										Treated in Emergency Room?
									</label>
									<Select
										value={formData.treated_in_er.toString() == 'true' ? 'Yes' : 'No'}
										onValueChange={value =>
											setFormData(prev => ({ ...prev, treated_in_er: value === 'Yes' }))
										}
									>
										<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
											<SelectValue placeholder='' />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value={'Yes'}>Yes</SelectItem>
											<SelectItem value={'No'}>No</SelectItem>
										</SelectContent>
									</Select>
									{errors.treated_in_er && (
										<div className='mt-1 text-sm text-red-500'>{errors.treated_in_er}</div>
									)}
								</div>

								<div className=''>
									<label className='block pl-1 text-xs font-medium text-gray-800'>
										Hospitalized as In-Patient?{JSON.stringify(formData.hospitalized)}
									</label>
									<Select
										value={formData.hospitalized.toString() == 'true' ? 'Yes' : 'No'}
										onValueChange={value =>
											setFormData(prev => ({
												...prev,
												hospitalized: value === 'Yes',
											}))
										}
									>
										<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
											<SelectValue placeholder='' />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value={'Yes'}>Yes</SelectItem>
											<SelectItem value={'No'}>No</SelectItem>
										</SelectContent>
									</Select>
									{errors.hospitalized && (
										<div className='mt-1 text-sm text-red-500'>{errors.hospitalized}</div>
									)}
								</div>

								<div className=''>
									<label className='block pl-1 text-xs font-medium text-gray-800'>
										Incident Outcome
									</label>
									<Select
										value={formData.incident_outcome}
										onValueChange={value => {
											setFormData(prev => ({ ...prev, incident_outcome: value }));
											validateField('incident_outcome', value);
										}}
									>
										<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
											<SelectValue placeholder='' />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value={'Death'}>Death</SelectItem>
											<SelectItem value={'Days Away from Work'}>Days Away from Work</SelectItem>
											<SelectItem value={'Job Transfer/Restricted Work Activity'}>
												Job Transfer/Restricted Work Activity
											</SelectItem>
											<SelectItem value={'Other'}>Other</SelectItem>
										</SelectContent>
									</Select>
									{errors.incident_outcome && (
										<div className='mt-1 text-sm text-red-500'>{errors.incident_outcome}</div>
									)}
								</div>

								<div className=''>
									<label className='block pb-2 pl-1 text-xs font-medium text-gray-800'>
										No. of Days Away from Work
									</label>
									<Input
										name='days_away_from_work'
										value={formData.days_away_from_work}
										onChange={handleChange}
									/>
									{errors.days_away_from_work && (
										<div className='mt-1 text-sm text-red-500'>{errors.days_away_from_work}</div>
									)}
									<div className='mt-2 pl-1 text-xs text-gray-500'>If no days, enter '0'</div>
								</div>

								<div className=''>
									<label className='block pb-2 pl-1 text-xs font-medium text-gray-800'>
										No. of Days on Job Transfer/Restriction
									</label>
									<Input
										name='job_transfer_days'
										value={formData.job_transfer_days}
										onChange={handleChange}
									/>
									{errors.job_transfer_days && (
										<div className='mt-1 text-sm text-red-500'>{errors.job_transfer_days}</div>
									)}
									<div className='mt-2 pl-1 text-xs text-gray-500'>If no days, enter '0'</div>
								</div>

								<div className=''>
									<label className='block pl-1 text-xs font-medium text-gray-800'>
										Date of Death
									</label>
									<div className='mt-2'>
										<Popover>
											<PopoverTrigger asChild>
												<Button variant='outline' className={'w-full'}>
													{formData.date_of_death
														? format(formData.date_of_death, 'PPP')
														: 'Pick a date'}
													<CalendarIcon className='ml-2 h-4 w-4' />
												</Button>
											</PopoverTrigger>
											<PopoverContent className='w-auto p-0'>
												<Calendar
													mode='single'
													selected={deathDate}
													onSelect={value => {
														setDeathDate(value);
														setFormData((prevData: FormData) => ({
															...prevData,
															date_of_death: value || '',
														}));
													}}
												/>
											</PopoverContent>
										</Popover>
									</div>
									{errors.date_of_death && (
										<div className='mt-1 text-sm text-red-500'>{errors.date_of_death}</div>
									)}
								</div>
							</div>
						</div>
					</div>
				</form>
			</div>

			<div className='flex items-center justify-between gap-x-3'>
				<div className='flex w-1/3 items-center gap-2'>
					Signature{':'}
					<Input
						type='text'
						placeholder='Enter signature'
						name='signature'
						value={signature}
						className='w-full'
						onChange={e => setSignature(e.target.value)}
					/>
				</div>
				{!isReadOnly && (
					<div className='flex items-center gap-2'>
						<Button
							disabled={isLoading.submit}
							variant='outline'
							onClick={() => router.get('/project-management/incidents')}
						>
							Cancel
						</Button>
						<Button variant='default' onClick={handleSubmit} disabled={isLoading.submit}>
							{isLoading.submit ? (
								<>
									<Loader2 className='mr-2 h-4 w-4 animate-spin' />
									{incident?.id ? 'Updating...' : 'Creating...'}
								</>
							) : (
								<>{incident?.id ? 'Update' : 'Create'} Incident</>
							)}
						</Button>
					</div>
				)}
			</div>

			<DrawerWrapperRight
				open={openAssignedToDrawer}
				setOpen={setOpenAssignedToDrawer}
				title='Select Employee'
				children={
					<SelectContactsWLList
						setOpen={setOpenAssignedToDrawer}
						existingUserIds={incidentPeople.people.map(person => person.id)}
						type='incident'
					/>
				}
			/>
		</div>
	);
}
