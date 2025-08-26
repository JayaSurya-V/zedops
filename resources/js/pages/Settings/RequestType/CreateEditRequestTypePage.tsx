import _app from '@/pages/_app';
import React, { useState } from 'react';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button, Input } from '@/components/ui';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import SelectProjectList from '@/components/A_daily-logs/people/SelectProjectList';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import AddEditCustomFieldDialog from '@/components/supply-chain/correspondence/AddEditCustomFieldDialog';
import AddNewCustomSectionDialog from '@/components/supply-chain/correspondence/AddEditSectionDialog';
import AddEditSectionDialog from '@/components/supply-chain/correspondence/AddEditSectionDialog';
import { DeleteOutlineDialog } from '@/components/A_shared/DeleteOutlineDialog';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { ArrowLeft, Pencil, Plus, TrashIcon } from 'lucide-react';
import { PencilSquareIcon } from '@heroicons/react/24/solid';
import { REQUEST_TYPE_TEMPLATE_LIST } from '@/utils/helper';

// FieldsetItem type
export type FieldsetItem = {
	id: number;
	name: string;
	fieldType: string;
	value: string | string[];
	enabled: boolean;
	required: boolean;
	showInForm: boolean;
	disabled?: boolean;
	dropdownOptions?: string[];
	dropdownSelectedOptions?: string;
};

// FieldsetGroup type
type FieldsetGroup = {
	section: string;
	isDynamic: boolean;

	fields: FieldsetItem[];
};

type FieldType = 'text' | 'number' | 'date' | 'dropdown' | 'file';

interface Field {
	id: number;
	name: string;
	fieldType: FieldType;
	value: string;
	enabled: boolean;
	required: boolean;
	showInForm: boolean;
}

export default function CreateEditRequestTypePage() {
	const { requestType } = usePage().props as unknown as {
		requestType: {
			id: number;
			request_id: string;
			slug: string;
			name: string;
			number_prefix: string;
			dynamic_section_fields: any;
			project_lists: number[];
			projects_assigned: number;
			request_type_slug: string;
			request_type_id: number;
		};
	};
	const [enableDraft, setEnableDraft] = useState(false);
	const [enableSave, setEnableSave] = useState(false);
	const [open, setOpen] = useState(false);
	const [isEditing, setIsEditing] = useState(false);
	const [editedName, setEditedName] = useState(requestType?.name || '');

	const handleRename = () => {
		setIsEditing(false);

		if (editedName.trim() && editedName !== requestType.name) {
			const updatedData = {
				...requestType,
				name: editedName,
			};

			// router.put(route('settings.update-request-type'), updatedData, {
			// 	preserveScroll: true,
			// 	onSuccess: () => {
			// 		Toast.success('Request type renamed successfully');
			// 		setEditedName(updatedData.name);
			// 	},
			// 	onError: error => {
			// 		Toast.error(Object.values(error)[0] || 'Rename failed');
			// 	},
			// });
		}
	};

	const [openProjects, setOpenProjects] = useState(false);
	const savedFieldGroups = localStorage.getItem(`request_${requestType.request_id}`);

	const initialFieldGroups = requestType?.dynamic_section_fields
		? requestType?.dynamic_section_fields
		: savedFieldGroups
			? JSON.parse(savedFieldGroups)
			: [];

	const [fieldGroups, setFieldGroups] = useState<FieldsetGroup[]>(initialFieldGroups); // No default section

	const handleAddSection = (section: { id: number; name: string; repeat: boolean }) => {
		const newSection: FieldsetGroup = {
			section: section.name,
			isDynamic: section.repeat,
			fields: [],
		};
		setFieldGroups(prev => [...prev, newSection]);
		setEnableDraft(true);
		setEnableSave(true);
	};

	const handleAddField = (sectionName: string, field: FieldsetItem) => {
		setFieldGroups(prev =>
			prev.map(group => (group.section === sectionName ? { ...group, fields: [...group.fields, field] } : group))
		);
		setEnableDraft(true);
		setEnableSave(true);
	};
	const handleDelete = (sectionName: string) => {
		setFieldGroups(prev => prev.filter(group => group.section !== sectionName));
	};
	const handleDeleteField = (sectionName: string, fieldId: number) => {
		setFieldGroups(prev =>
			prev.map(group =>
				group.section === sectionName
					? { ...group, fields: group.fields.filter(field => field.id !== fieldId) }
					: group
			)
		);
		setEnableDraft(true);
	};
	const handleEditSection = (originalSectionName: string, updated: { name: string; repeat: boolean }) => {
		setFieldGroups(prev =>
			prev.map(group =>
				group.section === originalSectionName
					? { ...group, section: updated.name, isDynamic: updated.repeat }
					: group
			)
		);
		setEnableDraft(true);
	};
	const handleEditField = (updatedField: FieldsetItem, section: string) => {
		setFieldGroups(prev =>
			prev.map(group =>
				group.section === section
					? {
							...group,
							fields: group.fields.map(field => (field.id === updatedField.id ? updatedField : field)),
						}
					: group
			)
		);
		setEnableDraft(true);
		setEnableSave(true);
	};

	const handleEnableToggle = (id: number, checked: boolean) => {
		setFieldGroups(prev =>
			prev.map(group => ({
				...group,
				fields: group.fields.map(field => (field.id === id ? { ...field, enabled: checked } : field)),
			}))
		);
		setEnableDraft(true);
		setEnableSave(true);
	};

	const handleRequiredToggle = (id: number, checked: boolean) => {
		setFieldGroups(prev =>
			prev.map(group => ({
				...group,
				fields: group.fields.map(field => (field.id === id ? { ...field, required: checked } : field)),
			}))
		);
		setEnableDraft(true);
		setEnableSave(true);
	};

	const handleSave = () => {
		const obj = {
			request_id: requestType.request_id,
			name: requestType.name,
			number_prefix: requestType.number_prefix,
			dynamic_section_fields: fieldGroups,
		};
		router.put(route('settings.update-request-type'), obj, {
			onSuccess: () => {
				Toast.success('Request type updated successfully');
			},
			onError: error => {
				Toast.error(Object.values(error)[0] || 'Failed to update request type');
			},
			onFinish: () => {
				setOpenProjects(true);
				setEnableSave(false);
				localStorage.removeItem(`request_${requestType.request_id}`);
			},
		});
	};

	const handleSaveDraft = () => {
		if (savedFieldGroups && !enableDraft) {
			localStorage.removeItem(`request_${requestType.request_id}`);
			Toast.success('Draft removed successfully');
			setEnableDraft(false);
			return;
		}
		localStorage.setItem(`request_${requestType.request_id}`, JSON.stringify(fieldGroups));
		Toast.success('Draft saved successfully');
		setEnableDraft(false);
	};

	return (
		<div className='mx-auto space-y-6 py-8 sm:px-6 lg:px-8'>
			<div className='px-3'>
				<div className='mb-6 ml-1'>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem>
								<BreadcrumbLink href='/settings'>Settings</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbLink href='/settings/request-type'>Request Type</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<span className='font-medium capitalize text-gray-800'>Edit Request Field Sets</span>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='mt-3 flex'>
						{requestType?.name && (
							<div className='items-center justify-between px-10 pb-3 capitalize'>
								<Button
									variant={'outline'}
									onClick={() => router.visit('/settings/request-type')}
									className='mb-2 flex items-center text-sm font-medium'
								>
									<ArrowLeft className='mr-2 h-4 w-4' />
									Back
								</Button>
								<div className='mt-4 flex items-center gap-2'>
									{isEditing ? (
										<Input
											value={editedName}
											onChange={e => setEditedName(e.target.value)}
											onBlur={handleRename}
											onKeyDown={e => {
												if (e.key === 'Enter') handleRename();
											}}
											className='text-2xl font-bold tracking-tight'
										/>
									) : (
										<>
											<h1 className='text-2xl font-bold tracking-tight'>
												{editedName} Request Type
											</h1>
											<PencilSquareIcon
												className='h-5 w-5 cursor-pointer text-gray-500'
												onClick={() => setIsEditing(true)}
											/>
										</>
									)}
								</div>
								<span className='text-sm text-gray-500'>Add fieldset for {editedName}</span>
								<p className='text-sm text-gray-500'>Request Number: {requestType?.request_id}</p>
							</div>
						)}

						<div className='my-auto ml-auto space-x-2 pr-10'>
							<Button disabled={!enableSave} variant={'outline'} onClick={handleSave}>
								{requestType?.dynamic_section_fields
									? 'Update & Assign Project'
									: 'Save & Assign Project'}
							</Button>

							{!requestType?.dynamic_section_fields && (
								<Button
									variant={savedFieldGroups && !enableDraft ? 'destructive' : 'default'}
									onClick={handleSaveDraft}
								>
									{savedFieldGroups && !enableDraft ? 'Remove Draft' : 'Save as Draft'}
								</Button>
							)}
						</div>
					</div>

					<div className='grid grid-cols-12 gap-8 px-10'>
						<div className='col-span-10'>
							<div className='flex justify-end'>
								<Button variant='default' className='' onClick={() => setOpen(true)}>
									<Plus className='mr-2 h-4 w-4' />
									Add New Section
								</Button>
							</div>
							<div className='flex flex-col'>
								{fieldGroups.length === 0 ? (
									<div className='p-6 text-sm text-gray-500'>
										No section found. Click "Add Section" to get started.
									</div>
								) : (
									fieldGroups.map(group => (
										<div key={group.section} className='mb-6'>
											<div className='my-6 flex rounded-md border bg-gray-100'>
												<div className='px-6 py-3'>
													<span className='text-xs'>Section Name</span>
													<div className='text-base font-bold text-gray-700'>
														{group.section}
													</div>
												</div>

												{group.isDynamic && (
													<div className='ml-6 px-6 py-3'>
														<span className='text-xs'>
															Section is set to repeated fields, all fields in this
															section will be repeated on the form.
														</span>
														<div className='text-base font-bold text-gray-700'>
															Repeat Fields
														</div>
													</div>
												)}

												<div className='my-auto ml-auto mr-6 space-x-1.5'>
													<AddEditCustomFieldDialog
														isAdd={true}
														onAddField={field => handleAddField(group.section, field)}
													/>

													<AddEditSectionDialog
														isAdd={false}
														open={open}
														setOpen={setOpen}
														sectionToEdit={{
															id: Number(group.section.replace(/\D/g, '')),
															name: group.section,
															repeat: group.isDynamic,
														}}
														onEdit={updatedSection =>
															handleEditSection(group.section, updatedSection)
														}
													/>

													{requestType?.request_type_slug !== 'purchase-request' &&
														group.section !== 'Items' && (
															<DeleteOutlineDialog
																showIcon={true}
																onConfirm={() => handleDelete(group.section)}
															/>
														)}
												</div>
											</div>

											<div className='mb-1 flex justify-between px-4 text-sm font-semibold text-gray-600'>
												<span className='w-2/5'>Show In Form</span>
												<span className='w-3/5'>Field</span>
												<span className='w-3/5'>Type</span>
												<span className='w-3/5'>Value</span>
												<span className='w-1/5 text-right'>Required</span>
												<span className='w-2/5 text-right'>Actions</span>
											</div>

											<div className='mt-2 border-t'>
												{group.fields.map((field, index) => {
													const isDisabled = field.disabled;
													return (
														<div
															key={field.id}
															className={`flex items-center justify-between border-x border-b bg-white px-5 py-3 shadow-sm transition-all hover:bg-gray-50 ${
																isDisabled ? 'pointer-events-none opacity-50' : ''
															}`}
														>
															<div className='flex w-2/5 items-center'>
																<Switch
																	id={`enabled-${field.id}`}
																	checked={field.enabled}
																	onCheckedChange={(checked: boolean) =>
																		handleEnableToggle(field.id, checked)
																	}
																	disabled={isDisabled}
																/>
															</div>

															<div className='w-3/5'>
																<Label
																	htmlFor={`enabled-${field.id}`}
																	className='text-sm font-medium text-gray-800'
																>
																	{field.name}
																</Label>
															</div>

															<div className='w-3/5'>
																<Label className='text-xs font-medium uppercase tracking-wider text-gray-800'>
																	{field.fieldType}
																</Label>
															</div>
															<div className='w-3/5'>
																<Label className='text-sm font-medium text-gray-800'>
																	{Array.isArray(field.value)
																		? field.value.join(', ')
																		: field.value}
																</Label>
															</div>

															<div className='flex w-1/5 justify-end'>
																<Checkbox
																	id={`required-${field.id}`}
																	checked={field.required}
																	onCheckedChange={(checked: boolean) =>
																		handleRequiredToggle(field.id, checked)
																	}
																	disabled={isDisabled}
																/>
															</div>

															<div
																className={`flex w-2/5 justify-end space-x-2 ${
																	requestType?.request_type_slug ===
																		'purchase-request' &&
																	group.section === 'Items' &&
																	index <= 3
																		? 'pointer-events-none opacity-50'
																		: ''
																}`}
															>
																<AddEditCustomFieldDialog
																	isAdd={false}
																	section={group.section}
																	initialData={{
																		id: field.id,
																		fieldName: field.name,
																		fieldType: field.fieldType,
																		dropdownOptions: field.dropdownOptions,
																		dropdownSelectedOptions:
																			field.dropdownSelectedOptions,
																	}}
																	onEditField={handleEditField}
																/>

																<DeleteOutlineDialog
																	showIcon={true}
																	onConfirm={() =>
																		handleDeleteField(group.section, field.id)
																	}
																/>
															</div>
														</div>
													);
												})}
											</div>
										</div>
									))
								)}
							</div>
						</div>

						<div className='col-span-2 my-auto'>
							<div className='space-y-4'>
								<AddEditSectionDialog
									open={open}
									setOpen={setOpen}
									isAdd={true}
									onAdd={handleAddSection}
								/>
							</div>
						</div>
					</div>
				</div>
			</div>

			<DrawerWrapperRight
				open={openProjects}
				setOpen={setOpenProjects}
				title='Select Project'
				children={
					<SelectProjectList
						existingProjectIds={requestType.project_lists}
						type='material_request_template'
						selectedTemplateId={requestType.id}
						setOpen={setOpenProjects}
					/>
				}
			/>
		</div>
	);
}

// Apply _app.tsx layout
CreateEditRequestTypePage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
