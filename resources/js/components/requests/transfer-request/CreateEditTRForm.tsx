import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Check, CheckIcon, ChevronsUpDown, PlusIcon, SaveIcon, Trash2, XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Project } from '@/interface/projectmanagement.interface';
import { useProjectStore } from '@/stores';
import BackButton from '@/components/A_shared/BackButton';
import MaterialMasterDrawerList from '@/components/material-master/drawer/MaterialMasterDrawerList';
import DrawerWrapperRightLg from '@/components/A_shared/DrawerWrapperRightLg';
import { Toast } from '@/utils/toast';
import { TransferRequestInterface } from '@/interface/request/transfer-request.interface';
import { TRDetailsCard } from '@/components/requests/transfer-request/TRDetailsCard';

export const STATIC_DELIVERY_LOCATION = [
	{ label: 'Site A Warehouse', value: '1' },
	{ label: 'Site B Warehouse', value: '2' },
	{ label: 'Main Warehouse', value: '3' },
];

interface Prop {
	isEditMode?: boolean;
	isWarehouseMode?: boolean;
	request?: TransferRequestInterface | null;
	requestID?: string;
}

type TRLineItem = {
	material_id: number;
	code?: string;
	name?: string;
	description?: string;
	brand?: any;
	model?: string;
	uom?: any;
	required_qty: string;
	accepted_qty?: string;
	specifications?: string;
	specification_desc?: string;
};

export const CreateEditTRForm: React.FC<Prop> = ({
	isEditMode = false,
	isWarehouseMode = false,
	request,
	requestID,
}) => {
	const { selectedProject } = useProjectStore();
	const { auth } = usePage().props as unknown as {
		auth: { user: { id: number; permissions: string[] } };
	};

	const [trName, setTrName] = useState('');
	const [priority, setPriority] = useState('');
	const [expectedDate, setExpectedDate] = useState('');
	const [description, setDescription] = useState('');

	const [openMaterialDrawer, setOpenMaterialDrawer] = useState(false);

	const [deliveryLocationValue, setDeliveryLocationValue] = useState('');
	const [openDeliveryLocation, setOpenDeliveryLocation] = useState(false);

	const [openProject, setOpenProject] = React.useState(false);
	const projectInitialValue = JSON.parse(
		localStorage.getItem(`project_management_start_inspection_project_${auth?.user?.id}`) ||
			'{"name": "", "id": null}'
	);
	const [projectValue, setProjectValue] = React.useState<{ name: string; id: number | null }>(projectInitialValue);
	const [projectList, setProjectList] = React.useState<Project[]>([]);
	const [projectLoading, setProjectLoading] = React.useState<boolean>(true);
	const [projectError, setProjectError] = React.useState<string | null>(null);

	const [openUser, setOpenUser] = useState(false);
	const [userValues, setUserValues] = useState<{ id: number; name: string }[]>([]);
	const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
	const [assigneeIds, setAssigneeIds] = useState<number[]>([]);
	const [userList, setUserList] = useState<any[]>([]);
	const [userLoading, setUserLoading] = useState<boolean>(false);
	const [userError, setUserError] = useState<string | null>(null);

	const [pickedItems, setPickedItems] = useState<any[]>([]);
	const [lines, setLines] = useState<TRLineItem[]>([]);

	const [errors, setErrors] = useState<{ [key: string]: string }>({});
	const [loading, setLoading] = useState(false);

	const inputStyle =
		'h-10 w-full rounded-md bg-transparent border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0';

	useEffect(() => {
		if (isEditMode && request) {
			setTrName(request.title || '');
			setPriority(request.priority || '');
			setExpectedDate(request.due_date || '');
			setDescription(request.description || '');

			setDeliveryLocationValue(
				request.delivery_location !== null && request.delivery_location !== undefined
					? String(request.delivery_location)
					: ''
			);

			setProjectValue({
				id: request.project_id ?? null,
				name: request.project_name ?? '',
			});

			const rids = (request as any)?.assignee_id ?? [];
			const rnames = (request as any)?.assignee_name ?? [];

			if (Array.isArray(rids) && rids.length > 0) {
				const userVals = rids.map((id: number, idx: number) => ({
					id: Number(id),
					name: rnames[idx] || `User ${id}`,
				}));

				const userObjs = rids.map((id: number, idx: number) => ({
					id: Number(id),
					name: rnames[idx] || `User ${id}`,
					email: '',
					roles: [],
				}));

				setUserValues(userVals);
				setSelectedUsers(userObjs);
				setAssigneeIds(rids.map((id: number) => Number(id)));
			} else {
				setUserValues([]);
				setSelectedUsers([]);
				setAssigneeIds([]);
			}

			if (request.items?.length) {
				const mappedLines: TRLineItem[] = request.items.map((item: any) => ({
					material_id: item.material_id ?? item.id,
					code: item.code ?? '',
					name: item.name ?? '',
					description: item.description ?? '',
					brand: item.brand ?? '',
					model: item.model ?? '',
					uom: item?.uom?.name ?? '',
					required_qty: String(item.required_qty ?? ''),
					specification_desc: item.specification_desc ?? '',
				}));
				setLines(mappedLines);
			}
		} else {
			setTrName('');
			setPriority('');
			setExpectedDate('');
			setDescription('');
			setDeliveryLocationValue('');
			setProjectValue({ name: '', id: null });
			setLines([]);
			setUserValues([]);
			setSelectedUsers([]);
			setAssigneeIds([]);
		}
	}, [isEditMode, request]);

	useEffect(() => {
		if (projectList.length && projectValue.id && !projectValue.name) {
			const match = projectList.find(p => p.id === projectValue.id);
			if (match) {
				setProjectValue(prev => ({ ...prev, name: match.project_name }));
			}
		}
	}, [projectList, projectValue.id, projectValue.name]);

	useEffect(() => {
		if (selectedProject?.id) {
			setProjectValue({ name: selectedProject.project_name, id: selectedProject.id });
		}
	}, [selectedProject?.id]);

	useEffect(() => {
		const fetchProjects = async () => {
			try {
				setProjectLoading(true);
				const response = await axios.get('/projects/all?limit=0-10');
				if (response.data?.status && response.data.data) setProjectList(response.data.data);
				setProjectLoading(false);
			} catch (err) {
				console.error('Error fetching projects:', err);
				setProjectError('Failed to load projects. Please try again later.');
				setProjectLoading(false);
			}
		};
		fetchProjects();
	}, []);

	useEffect(() => {
		const fetchUsers = async () => {
			try {
				setUserLoading(true);
				const response = await axios.get(route('users.entries'), {
					params: { limit: 1 - 10 },
				});
				const rows: any[] = Array.isArray(response.data) ? response.data : (response?.data?.data ?? []);
				setUserList(rows);
				setUserLoading(false);
			} catch (err) {
				console.error('Error fetching users:', err);
				setUserError('Failed to load users. Please try again later.');
				setUserLoading(false);
			}
		};
		fetchUsers();
	}, []);

	const validateForm = () => {
		const newErrors: { [key: string]: string } = {};

		if (!trName.trim()) newErrors.trName = 'Title is required.';
		if (!projectValue.id) newErrors.project = 'Project is required.';
		if (!deliveryLocationValue) newErrors.deliveryLocation = 'Delivery location is required.';
		if (!priority) newErrors.priority = 'Priority is required.';
		if (!expectedDate) newErrors.expectedDate = 'Due date is required.';
		if (!userValues.length) newErrors.assignee = 'Assignee is required.';

		if (!lines.length) {
			newErrors.items = 'At least one line item is required.';
		} else {
			lines.forEach((line, idx) => {
				if (!line.required_qty || Number(line.required_qty) <= 0) {
					newErrors[`line_${idx}`] = `Quantity is required and must be greater than 0`;
				}
			});
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const mergePickedIntoLines = (picked: any[]) => {
		setLines(prev => {
			const existingIds = new Set(prev.map(l => l.material_id));
			const additions: TRLineItem[] = picked
				.filter(p => !existingIds.has(Number(p.id)))
				.map(p => ({
					material_id: Number(p.id),
					code: p.code ?? p.item_code ?? '',
					name: p.displayName ?? p.name ?? '',
					description: p.description ?? '',
					brand: p.brand ?? '',
					model: p.model ?? '',
					uom: p.uom?.name ?? '',
					required_qty: '',
					specification_desc: p.specification_desc ?? '',
				}));
			console.log('Adding items to lines:', additions);
			return [...prev, ...additions];
		});
	};

	const updateQty = (idx: number, value: string) => {
		setLines(prev => {
			const next = [...prev];
			next[idx].required_qty = value;
			return next;
		});
	};

	const updateAcceptedQty = (idx: number, value: string) => {
		setLines(prev => {
			const next = [...prev];
			next[idx].accepted_qty = value;
			return next;
		});
	};

	const removeLine = (idx: number) => {
		setLines(prev => prev.filter((_, i) => i !== idx));
	};

	const clearError = (field: string) => {
		setErrors(prev => {
			const newErrors = { ...prev };
			delete newErrors[field];
			return newErrors;
		});
	};

	const buildPayload = (status: string) => {
		if (isEditMode) {
			return {
				type: 'Transfer Request',
				request_id: request?.request_id || null,
				title: trName,
				project_id: projectValue.id,
				due_date: expectedDate || null,
				priority: priority || null,
				delivery_location: deliveryLocationValue || null,
				description: description || '',
				status: status,
				source_project_id: null,
				source_location: null,
				assignee_id: assigneeIds ?? '',
				items: lines.map(l => ({
					material_id: l.material_id,
					required_qty: l.required_qty,
					specifications: l.specifications || null,
					notes: '',
				})),
			};
		} else {
			return {
				type: 'Transfer Request',
				title: trName,
				project_id: projectValue.id,
				due_date: expectedDate || null,
				priority: priority || null,
				delivery_location: deliveryLocationValue || null,
				description: description || '',
				status: status,
				source_project_id: null,
				source_location: null,
				assignee_id: assigneeIds ?? '',
				items: lines.map(l => ({
					material_id: l.material_id,
					required_qty: l.required_qty,
					specifications: l.specifications || null,
					notes: '',
				})),
			};
		}
	};

	const handleConfirm = async (status: string) => {
		if (status === 'Pending' && !validateForm()) return;

		const payload = buildPayload(status);
		setLoading(true);

		try {
			if (!isEditMode) {
				await handleCreateRequest(payload);
			} else {
				await handleEditRequest(payload);
			}
		} catch (err) {
			console.error(err);
			setLoading(false);
		}
	};

	const handleCreateRequest = async (payload: any) => {
		router.post(route('transfer-requests.store'), payload, {
			preserveScroll: true,
			onSuccess: () => {
				Toast.success('Request Created Successfully');
				router.visit('/transfer-request');
				setLoading(false);
			},
			onError: errors => {
				console.error('Create error:', errors);
				Toast.error(Object.values(errors)[0]);
				setLoading(false);
			},
			onFinish: () => setLoading(false),
		});
	};

	const handleEditRequest = async (payload: any) => {
		router.put(route('transfer-requests.update', { id: requestID }), payload, {
			preserveScroll: true,
			onSuccess: () => {
				Toast.success('Request Updated');
				router.visit('/transfer-request');
			},
			onError: errors => {
				console.error('Update error:', errors);
				Toast.error('Failed to save draft. Please try again.');
			},
			onFinish: () => setLoading(false),
		});
	};

	return (
		<>
			<div className='mb-6 flex items-center'>
				<BackButton label='' to='/transfer-request' />
				<div className='ml-4'>
					<h2 className='text-xl font-bold'>{isEditMode ? 'Edit ' : 'Create'} Transfer Request</h2>
					<p className='text-gray-500'>
						Transfer Request is a document that is used to request transfers from vendors / inventory.
					</p>
				</div>
				<div className='ml-auto space-x-2'>
					<Button
						className='ml-auto'
						variant='outline'
						onClick={() => {
							router.visit('/transfer-request');
						}}
					>
						<XIcon /> Cancel
					</Button>
					<Button variant={'outline'} disabled={loading} onClick={() => handleConfirm('Draft')}>
						{loading ? (
							'Saving...'
						) : (
							<>
								<SaveIcon /> Save as Draft
							</>
						)}
					</Button>
					<Button disabled={loading} onClick={() => handleConfirm('Pending')}>
						{loading ? (
							'Submitting...'
						) : (
							<>
								<CheckIcon /> Submit
							</>
						)}
					</Button>
				</div>
			</div>

			<div className='space-y-3'>
				{isWarehouseMode && <TRDetailsCard request={request} requestID={requestID} />}

				{!isWarehouseMode && (
					<div className='rounded-lg border bg-gray-100 p-3'>
						<div className='mb-4 flex items-start justify-between'>
							<div className='ml-2'>
								<div className='text-base font-bold'>Transfer Request Information</div>
								<div className='mt-1 text-sm font-medium text-gray-500'>
									Fill the basic information about the transfer request.
								</div>
							</div>
						</div>

						<div className='grid grid-cols-3 gap-6 rounded-lg border bg-white px-5 pb-5 pt-4'>
							<div className='space-y-2'>
								<label className='label'>
									Transfer Request Title <span className='text-destructive'>*</span>
								</label>
								<Input
									value={trName}
									onChange={e => {
										setTrName(e.target.value);
										clearError('trName');
									}}
									placeholder='TR for Concrete Work'
								/>
								{errors.trName && (
									<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>{errors.trName}</p>
								)}
							</div>

							<div className='space-y-2'>
								<label className='label'>
									Select Project <span className='text-destructive'>*</span>
								</label>
								<Popover
									open={openProject}
									onOpenChange={value => {
										if (!selectedProject?.id) setOpenProject(value);
										clearError('project');
									}}
								>
									<PopoverTrigger asChild>
										<Button
											variant='outline'
											role='combobox'
											aria-expanded={openProject}
											className='flex w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-left text-sm'
										>
											{projectValue.name || 'Select project...'}
											<ChevronsUpDown className='ml-2 h-4 w-4 opacity-50' />
										</Button>
									</PopoverTrigger>
									<PopoverContent className='w-[--radix-popover-trigger-width] p-0'>
										<Command>
											<CommandInput placeholder='Search projects...' className='h-9' />
											<CommandList>
												<CommandEmpty>No project found.</CommandEmpty>
												<CommandGroup>
													{projectList.map(project => (
														<CommandItem
															key={project.id}
															disabled={
																selectedProject?.id
																	? project.id !== selectedProject?.id
																	: false
															}
															value={project.id.toString()}
															onSelect={currentValue => {
																const isSame =
																	currentValue === projectValue.id?.toString();
																const newValue = {
																	name: isSame ? '' : project.project_name,
																	id: isSame ? null : Number(currentValue),
																};
																setProjectValue(newValue);
																clearError('project');
																localStorage.setItem(
																	`project_management_start_inspection_project_${auth?.user?.id}`,
																	JSON.stringify(newValue)
																);
																setOpenProject(false);
															}}
															className='flex w-full items-center justify-between px-4 py-2 text-sm'
														>
															<span className='block max-w-[90%] overflow-hidden truncate text-ellipsis'>
																{project.project_name}
															</span>
															<Check
																className={cn(
																	'ml-2 h-4 w-4',
																	projectValue.id === project.id
																		? 'opacity-100'
																		: 'opacity-0'
																)}
															/>
														</CommandItem>
													))}
												</CommandGroup>
											</CommandList>
										</Command>
									</PopoverContent>
								</Popover>
								{errors.project && (
									<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>{errors.project}</p>
								)}
							</div>

							<div className='space-y-2'>
								<label className='label'>
									Delivery Location <span className='text-destructive'>*</span>
								</label>
								<Popover
									open={openDeliveryLocation}
									onOpenChange={value => {
										setOpenDeliveryLocation(value);
										clearError('deliveryLocation');
									}}
								>
									<PopoverTrigger asChild>
										<button
											type='button'
											className='flex w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-left text-sm'
										>
											{deliveryLocationValue
												? STATIC_DELIVERY_LOCATION.find(p => p.value === deliveryLocationValue)
														?.label
												: 'Select delivery location...'}
											<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
										</button>
									</PopoverTrigger>
									<PopoverContent className='w-[--radix-popover-trigger-width] p-0'>
										<Command className='w-full'>
											<CommandInput placeholder='Search location...' className='h-9' />
											<CommandList>
												<CommandEmpty>No delivery location found.</CommandEmpty>
												<CommandGroup>
													{STATIC_DELIVERY_LOCATION.map(location => (
														<CommandItem
															key={location.value}
															value={location.value}
															onSelect={currentValue => {
																setDeliveryLocationValue(
																	currentValue === deliveryLocationValue
																		? ''
																		: currentValue
																);
																clearError('deliveryLocation');
																setOpenDeliveryLocation(false);
															}}
														>
															{location.label}
															<Check
																className={cn(
																	'ml-auto',
																	deliveryLocationValue === location.value
																		? 'opacity-100'
																		: 'opacity-0'
																)}
															/>
														</CommandItem>
													))}
												</CommandGroup>
											</CommandList>
										</Command>
									</PopoverContent>
								</Popover>
								{errors.deliveryLocation && (
									<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>
										{errors.deliveryLocation}
									</p>
								)}
							</div>

							<div className='space-y-2'>
								<label className='label'>
									Priority <span className='text-destructive'>*</span>
								</label>
								<Select
									value={priority}
									onValueChange={val => {
										setPriority(val);
										clearError('priority');
									}}
								>
									<SelectTrigger>
										<SelectValue placeholder='Select Priority' />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value='High'>High</SelectItem>
										<SelectItem value='Medium'>Medium</SelectItem>
										<SelectItem value='Low'>Low</SelectItem>
									</SelectContent>
								</Select>
								{errors.priority && (
									<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>
										{errors.priority}
									</p>
								)}
							</div>

							<div className='space-y-2'>
								<label className='label'>
									Due Date <span className='text-destructive'>*</span>
								</label>
								<Input
									type='date'
									value={expectedDate}
									onChange={e => {
										setExpectedDate(e.target.value);
										clearError('expectedDate');
									}}
								/>
								{errors.expectedDate && (
									<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>
										{errors.expectedDate}
									</p>
								)}
							</div>

							<div className='space-y-2'>
								<label className='label'>
									Assign To&nbsp;<span className='text-destructive'>*</span>
								</label>

								<Popover open={openUser} onOpenChange={value => setOpenUser(value)}>
									<PopoverTrigger asChild>
										<Button
											variant='outline'
											role='combobox'
											aria-expanded={openUser}
											className='flex w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-left text-sm'
										>
											{userValues.length > 0
												? `${userValues.length} selected`
												: userLoading
													? 'Loading users...'
													: 'Select users...'}
											<ChevronsUpDown className='ml-2 h-4 w-4 opacity-50' />
										</Button>
									</PopoverTrigger>

									<PopoverContent className='w-[--radix-popover-trigger-width] p-0'>
										<Command>
											<CommandInput placeholder='Search users...' className='h-9' />
											<CommandList>
												{userError ? (
													<CommandEmpty>{userError}</CommandEmpty>
												) : (
													<>
														<CommandEmpty>No user found.</CommandEmpty>
														<CommandGroup>
															{userList.map(u => {
																const isSelected = userValues.some(
																	sel => sel.id === u.id
																);
																return (
																	<CommandItem
																		key={u.id}
																		value={u.id.toString()}
																		onSelect={() => {
																			let updatedValues, updatedUsers, updatedIds;
																			if (isSelected) {
																				updatedValues = userValues.filter(
																					sel => sel.id !== u.id
																				);
																				updatedUsers = selectedUsers.filter(
																					sel => sel.id !== u.id
																				);
																				updatedIds = assigneeIds.filter(
																					id => id !== u.id
																				);
																			} else {
																				updatedValues = [
																					...userValues,
																					{
																						id: u.id,
																						name: u.name,
																					},
																				];
																				updatedUsers = [...selectedUsers, u];
																				updatedIds = [...assigneeIds, u.id];
																			}
																			setUserValues(updatedValues);
																			setSelectedUsers(updatedUsers);
																			setAssigneeIds(updatedIds);
																			clearError('assignee');
																		}}
																		className='flex w-full items-center justify-between px-4 py-2 text-sm'
																	>
																		<div className='flex max-w-[90%] flex-col overflow-hidden'>
																			<span className='truncate font-medium'>
																				{u.name} ({u.email})
																			</span>
																			{u.roles?.length ? (
																				<span className='truncate text-xs'>
																					{u.roles
																						.map((r: any) => r.name)
																						.join(', ')}
																				</span>
																			) : null}
																		</div>
																		<Check
																			className={cn(
																				'ml-2 h-4 w-4',
																				isSelected ? 'opacity-100' : 'opacity-0'
																			)}
																		/>
																	</CommandItem>
																);
															})}
														</CommandGroup>
													</>
												)}
											</CommandList>
										</Command>
									</PopoverContent>
								</Popover>

								{userValues.length > 0 && (
									<div className='mt-2 flex flex-wrap gap-2'>
										{userValues.map(u => (
											<span
												key={u.id}
												className='flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-xs font-medium text-white'
											>
												{u.name}
												<div
													onClick={() => {
														setUserValues(prev => prev.filter(sel => sel.id !== u.id));
														setSelectedUsers(prev => prev.filter(sel => sel.id !== u.id));
														setAssigneeIds(prev => prev.filter(id => id !== u.id));
													}}
													className='ml-1 cursor-pointer text-white'
												>
													×
												</div>
											</span>
										))}

										<div
											onClick={() => {
												setUserValues([]);
												setSelectedUsers([]);
												setAssigneeIds([]);
											}}
											className='cursor-pointer rounded-full bg-destructive px-2 py-1 text-xs font-medium text-white'
										>
											Clear all
										</div>
									</div>
								)}

								{errors.assignee && (
									<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>
										{errors.assignee}
									</p>
								)}
							</div>

							<div className='col-span-2 space-y-2'>
								<label className='label'>Description</label>
								<Textarea
									value={description}
									onChange={e => setDescription(e.target.value)}
									placeholder='Enter description...'
								/>
							</div>
						</div>
					</div>
				)}

				<div className='rounded-lg border bg-gray-100 p-3'>
					<div className='mb-4 flex items-start justify-between'>
						<div className='ml-2'>
							<div className='text-base font-bold'>Add Line Items and Required Quantities</div>
							<div className='mt-1 text-sm font-medium text-gray-500'>
								Add items to the material request and quantity required for each item.
							</div>
						</div>
						<div className='my-auto'>
							<Button onClick={() => setOpenMaterialDrawer(true)}>
								<PlusIcon className='h-4 w-4' /> Material Item
							</Button>
						</div>
					</div>

					<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
						<Table>
							<TableHeader className='bg-white'>
								<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
									<TableHead className='table-head w-24'>Item Code</TableHead>
									<TableHead className='table-head w-44'>Item Name</TableHead>
									<TableHead className='table-head w-44'>Brand & Model</TableHead>
									<TableHead className='table-head w-44'>Specifications</TableHead>
									<TableHead className='table-head w-28'>Required Qty</TableHead>
									{isWarehouseMode && <TableHead className='table-head w-28'>Accept Qty</TableHead>}
									<TableHead className='table-head w-20'>UOM</TableHead>
									<TableHead className='table-head w-10 text-center'></TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{lines.length === 0 ? (
									<TableRow>
										<TableCell colSpan={6} className='py-6 text-center text-sm text-gray-500'>
											No items added yet. Click “Material Item” to add.
											{errors.items && (
												<p className='ml-2 mt-1 text-xs font-semibold text-destructive'>
													{errors.items}
												</p>
											)}
										</TableCell>
									</TableRow>
								) : (
									lines.map((line, idx) => (
										<TableRow key={line.material_id} className='divide-cell'>
											<TableCell className='table-cell w-24'>{line.code || '-'}</TableCell>
											<TableCell className='table-cell w-44'>
												<div className='text-gray-900'>{line.name || '-'}</div>
												<div className='mt-1 text-xs text-gray-500'>
													{line.description || '-'}
												</div>
											</TableCell>
											<TableCell className='table-cell w-44'>
												<div className='text-gray-900'>{line?.brand?.name || '-'}</div>
												<div className='mt-1 text-xs text-gray-500'>{line.model || '-'}</div>
											</TableCell>
											<TableCell className='table-cell w-44'>
												<div className='whitespace-pre-wrap text-sm text-gray-700'>
													{line.specification_desc || '-'}
												</div>
											</TableCell>
											<TableCell className='w-28 pl-2 font-medium text-gray-600'>
												<input
													type='number'
													placeholder='Qty'
													value={line.required_qty}
													onChange={e => {
														if (!isWarehouseMode) {
															updateQty(idx, e.target.value);
															clearError(`line_${idx}`);
															clearError('items');
														}
													}}
													disabled={isWarehouseMode}
													className={`${inputStyle} ${isWarehouseMode ? 'cursor-not-allowed bg-gray-100 text-gray-500' : ''} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
												/>
												{errors[`line_${idx}`] && (
													<p className='mt-1 text-xs font-semibold text-destructive'>
														{errors[`line_${idx}`]}
													</p>
												)}
											</TableCell>
											{isWarehouseMode && (
												<TableCell className='w-28 pl-2 font-medium text-gray-600'>
													<input
														type='number'
														placeholder='Qty'
														value={line.accepted_qty || ''}
														max={line.required_qty}
														onChange={e => {
															const val = e.target.value;
															if (Number(val) <= Number(line.required_qty)) {
																updateAcceptedQty(idx, val);
															} else {
																updateAcceptedQty(idx, String(line.required_qty));
															}
														}}
														className={`${inputStyle} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
													/>
												</TableCell>
											)}
											<TableCell className='table-cell w-20'>
												{line?.uom || '-'}
											</TableCell>
											<TableCell className='table-cell w-10 text-center'>
												<Trash2
													className='h-4 w-4 cursor-pointer text-destructive hover:text-red-700'
													onClick={() => removeLine(idx)}
												/>
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</div>
				</div>

				<div className='flex pt-3'>
					<div className='mx-auto space-x-2'>
						<Button
							className='ml-auto'
							variant='outline'
							onClick={() => {
								router.visit('/transfer-request');
							}}
						>
							<XIcon /> Cancel
						</Button>
						<Button variant={'outline'} disabled={loading} onClick={() => handleConfirm('Draft')}>
							{loading ? (
								'Saving...'
							) : (
								<>
									<SaveIcon /> Save as Draft
								</>
							)}
						</Button>
						<Button disabled={loading} onClick={() => handleConfirm('Pending')}>
							{loading ? (
								'Submitting...'
							) : (
								<>
									<CheckIcon /> Submit
								</>
							)}
						</Button>
					</div>
				</div>

				{openMaterialDrawer && (
					<DrawerWrapperRightLg
						open={openMaterialDrawer}
						setOpen={setOpenMaterialDrawer}
						title='Select Materials'
					>
						<MaterialMasterDrawerList
							onConfirm={(items, ids) => {
								console.log('Items: ', items);
								setPickedItems(items);
								mergePickedIntoLines(items);
								setOpenMaterialDrawer(false);
							}}
							initialSelectedIds={[]}
						/>
					</DrawerWrapperRightLg>
				)}
			</div>
		</>
	);
};


