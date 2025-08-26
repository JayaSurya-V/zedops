import React, { useState } from 'react';
import {
	Type,
	Mail,
	FileText,
	Hash,
	AlignLeft,
	CheckSquare,
	List,
	Calendar as CalendarIcon,
	Clock,
	Trash2,
	Settings,
	Plus,
	Save,
	Eye,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Toast } from '@/utils/toast';
import { router } from '@inertiajs/react';
import { TrashIcon } from '@heroicons/react/24/solid';

interface Field {
	label: string;
	description: string;
	placeholder: string;
	className: string;
	name: string;
	type: 'text' | 'email' | 'number' | 'textarea' | 'checkbox' | 'radio' | 'dropdown' | 'date' | 'datetime';
	datetime?: string;
	min?: string;
	max?: string;
	required: boolean;
	disabled: boolean;
	options?: string[];
	value?: string | Date;
}

type FieldType = Field['type'];

const fieldIcons: Record<FieldType, React.ReactNode> = {
	text: <Type className='h-4 w-4' />,
	email: <Mail className='h-4 w-4' />,
	// file: <FileText className='h-4 w-4' />,
	number: <Hash className='h-4 w-4' />,
	textarea: <AlignLeft className='h-4 w-4' />,
	checkbox: <CheckSquare className='h-4 w-4' />,
	radio: <List className='h-4 w-4' />,
	dropdown: <List className='h-4 w-4' />,
	date: <CalendarIcon className='h-4 w-4' />,
	datetime: <Clock className='h-4 w-4' />,
};

const fieldLabels: Record<FieldType, string> = {
	text: 'Text Input',
	email: 'Email',
	// file: 'File Upload',
	number: 'Number',
	textarea: 'Text Area',
	checkbox: 'Checkbox',
	radio: 'Radio Button',
	dropdown: 'Dropdown',
	date: 'Date Picker',
	datetime: 'Date-Time Picker',
};

const CustomForms: React.FC<{ moduleName: string; formFields: string; enabledSave?: boolean }> = ({
	moduleName,
	formFields,
	enabledSave = true,
}) => {
	const [fields, setFields] = useState<Field[]>(formFields ? JSON.parse(formFields) : []);
	const [selectedField, setSelectedField] = useState<Field | null>(null);
	const [showFieldDialog, setShowFieldDialog] = useState(false);
	const [activeTab, setActiveTab] = useState<'builder' | 'preview'>('builder');

	const defaultField: Field = {
		label: 'New Field',
		description: '',
		placeholder: '',
		className: '',
		name: '',
		type: 'text',
		required: false,
		disabled: false,
	};

	const addField = (type: FieldType) => {
		const newField: Field = {
			...defaultField,
			name: `field_${fields.length + 1}`,
			type,
			label: fieldLabels[type],
		};
		setFields([...fields, newField]);
	};

	const updateField = (updatedField: Field) => {
		if (selectedField) {
			setFields(prevFields =>
				prevFields.map(field => (field.name === selectedField.name ? updatedField : field))
			);
		}
		setShowFieldDialog(false);
		setSelectedField(null);
	};

	const deleteField = (fieldToDelete: Field) => {
		setFields(fields.filter(field => field.name !== fieldToDelete.name));
	};

	const updateFieldValue = (fieldName: string, value: string | Date) => {
		setFields(prevFields => prevFields.map(field => (field.name === fieldName ? { ...field, value } : field)));
	};

	const handleSubmit = () => {
		// if (fields.length === 0) {
		// 	Toast.error('Please add at least one field');
		// 	return;
		// }

		router.post(
			route('dynamic-forms.create'),
			{
				form_fields: JSON.stringify(fields),
				module_name: moduleName,
			},
			{
				onSuccess: () => Toast.success('Form updated successfully'),
				onError: error => Toast.error(Object.values(error)[0] || 'Failed to update form'),
			}
		);
	};

	const renderPreviewField = (field: Field) => {
		switch (field.type) {
			case 'text':
			case 'email':
			case 'number':
				return (
					<Input
						type={field.type}
						placeholder={field.placeholder}
						disabled={field.disabled}
						required={field.required}
					/>
				);
			case 'textarea':
				return <Textarea placeholder={field.placeholder} disabled={field.disabled} required={field.required} />;
			case 'checkbox':
				return (
					<div className='flex items-center space-x-2'>
						<Checkbox id={field.name} disabled={field.disabled} required={field.required} />
						<label
							htmlFor={field.name}
							className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
						>
							{field.label}
						</label>
					</div>
				);
			case 'radio':
				return (
					<RadioGroup disabled={field.disabled}>
						{field.options?.map((option, i) => (
							<div key={i} className='flex items-center space-x-2'>
								<RadioGroupItem value={option} id={`${field.name}-${i}`} />
								<Label htmlFor={`${field.name}-${i}`}>{option}</Label>
							</div>
						))}
					</RadioGroup>
				);
			case 'dropdown':
				return (
					<Select disabled={field.disabled}>
						<SelectTrigger>
							<SelectValue placeholder={field.placeholder || 'Select an option'} />
						</SelectTrigger>
						<SelectContent>
							{field.options?.map((option, i) => (
								<SelectItem key={i} value={option}>
									{option}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				);
			// case 'file':
			// 	return <Input type='file' disabled={field.disabled} required={field.required} />;
			case 'date':
				return (
					<Popover>
						<PopoverTrigger asChild>
							<Button
								variant='outline'
								className={cn(
									'w-full justify-start text-left font-normal',
									!field.value && 'text-muted-foreground'
								)}
							>
								<CalendarIcon className='mr-2 h-4 w-4' />
								{field.value && field.value instanceof Date ? (
									format(field.value, 'PPP')
								) : (
									<span>Pick a date</span>
								)}
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-auto p-0' align='start'>
							<Calendar
								mode='single'
								selected={field.value instanceof Date ? field.value : undefined}
								onSelect={date => updateFieldValue(field.name, date as Date)}
								disabled={field.disabled}
								required={field.required}
								initialFocus
							/>
						</PopoverContent>
					</Popover>
				);
			case 'datetime':
				return (
					<div className='flex gap-2'>
						<Popover>
							<PopoverTrigger asChild>
								<Button
									variant='outline'
									className={cn(
										'w-full justify-start text-left font-normal',
										!field.value && 'text-muted-foreground'
									)}
								>
									<CalendarIcon className='mr-2 h-4 w-4' />
									{field.value && field.value instanceof Date ? (
										format(field.value, 'PPP')
									) : (
										<span>Pick a date</span>
									)}
								</Button>
							</PopoverTrigger>
							<PopoverContent className='w-auto p-0' align='start'>
								<Calendar
									mode='single'
									selected={field.value instanceof Date ? field.value : undefined}
									onSelect={date => updateFieldValue(field.name, date as Date)}
									disabled={field.disabled}
									required={field.required}
									initialFocus
								/>
							</PopoverContent>
						</Popover>
						<Input
							type='time'
							className='w-[150px]'
							value={typeof field.value === 'string' ? field.value : ''}
							onChange={e => updateFieldValue(field.name, e.target.value)}
							disabled={field.disabled}
							required={field.required}
						/>
					</div>
				);
			default:
				return null;
		}
	};

	return (
		<div className='flex h-full gap-4'>
			{/* Field Types Sidebar */}
			<Card className='w-64 flex-shrink-0'>
				<CardContent className='p-4'>
					<h3 className='mb-4 font-semibold'>Available Fields</h3>
					<ScrollArea className='h-[calc(100vh-250px)]'>
						<div className='space-y-2'>
							{Object.entries(fieldLabels).map(([type, label]) => (
								<TooltipProvider key={type}>
									<Tooltip>
										<TooltipTrigger asChild>
											<Button
												variant='outline'
												className='w-full justify-start gap-2'
												onClick={() => addField(type as FieldType)}
											>
												{fieldIcons[type as FieldType]}
												{label}
											</Button>
										</TooltipTrigger>
										<TooltipContent>
											<p>Add {label} field</p>
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>
							))}
						</div>
					</ScrollArea>
				</CardContent>
			</Card>

			{/* Main Content Area */}
			<div className='flex-1'>
				<div className='mb-4 flex items-center justify-between'>
					<Tabs
						defaultValue='builder'
						className='w-full'
						onValueChange={v => setActiveTab(v as 'builder' | 'preview')}
					>
						<div className='mb-4 flex items-center justify-between'>
							<TabsList>
								<TabsTrigger value='builder' className='gap-2'>
									<Settings className='h-4 w-4' />
									Builder
								</TabsTrigger>
								<TabsTrigger value='preview' className='gap-2'>
									<Eye className='h-4 w-4' />
									Preview
								</TabsTrigger>
							</TabsList>
							{enabledSave && (
								<Button onClick={handleSubmit} className='gap-2'>
									<Save className='h-4 w-4' />
									Save Form
								</Button>
							)}
						</div>

						<TabsContent value='builder'>
							<Card>
								<CardContent className='p-6'>
									{fields.length === 0 ? (
										<div className='flex h-32 items-center justify-center text-gray-500'>
											<p>Click a field type to start building your form</p>
										</div>
									) : (
										<div className='space-y-4'>
											{fields.map(field => (
												<Card key={field.name} className='relative'>
													<CardContent className='flex items-center justify-between p-4'>
														<div className='flex items-center gap-3'>
															{fieldIcons[field.type]}
															<div>
																<p className='font-medium'>{field.label}</p>
																<p className='text-sm text-gray-500'>{field.type}</p>
															</div>
														</div>
														<div className='flex items-center gap-2'>
															<Button
																variant='ghost'
																size='sm'
																onClick={() => {
																	setSelectedField(field);
																	setShowFieldDialog(true);
																}}
															>
																<Settings className='h-4 w-4' />
															</Button>
															<Button
																variant='ghost'
																size='sm'
																onClick={() => deleteField(field)}
															>
																<TrashIcon className='h-4 w-4 text-gray-500' />
															</Button>
														</div>
													</CardContent>
												</Card>
											))}
										</div>
									)}
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value='preview'>
							<Card>
								<CardHeader>
									<CardTitle>Form Preview</CardTitle>
								</CardHeader>
								<CardContent className='p-6'>
									{fields.length === 0 ? (
										<div className='flex h-32 items-center justify-center text-gray-500'>
											<p>Add fields to see how your form will look</p>
										</div>
									) : (
										<form className='space-y-6' onSubmit={e => e.preventDefault()}>
											{fields.map(field => (
												<div key={field.name} className='space-y-2'>
													<Label htmlFor={field.name}>
														{field.label}
														{field.required && (
															<span className='ml-1 text-destructive'>*</span>
														)}
													</Label>
													{field.description && (
														<p className='text-sm text-muted-foreground'>
															{field.description}
														</p>
													)}
													{renderPreviewField(field)}
												</div>
											))}
											<Button type='submit' className='mt-4'>
												Submit
											</Button>
										</form>
									)}
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				</div>
			</div>

			{/* Field Edit Dialog */}
			<Dialog open={showFieldDialog} onOpenChange={setShowFieldDialog}>
				<DialogContent className='sm:max-w-[425px]'>
					<DialogHeader>
						<DialogTitle>Edit Field</DialogTitle>
					</DialogHeader>
					{selectedField && (
						<div className='grid gap-4 py-4'>
							<div className='grid gap-2'>
								<Label htmlFor='label'>Label</Label>
								<Input
									id='label'
									value={selectedField.label}
									onChange={e => setSelectedField({ ...selectedField, label: e.target.value })}
								/>
							</div>
							<div className='grid gap-2'>
								<Label htmlFor='description'>Description</Label>
								<Textarea
									id='description'
									value={selectedField.description}
									onChange={e => setSelectedField({ ...selectedField, description: e.target.value })}
								/>
							</div>
							<div className='grid gap-2'>
								<Label htmlFor='placeholder'>Placeholder</Label>
								<Input
									id='placeholder'
									value={selectedField.placeholder}
									onChange={e => setSelectedField({ ...selectedField, placeholder: e.target.value })}
								/>
							</div>
							{(selectedField.type === 'radio' || selectedField.type === 'dropdown') && (
								<div className='grid gap-2'>
									<Label>Options</Label>
									<div className='space-y-2'>
										{selectedField.options?.map((option, index) => (
											<div key={index} className='flex items-center gap-2'>
												<Input
													value={option}
													onChange={e => {
														const newOptions = [...(selectedField.options || [])];
														newOptions[index] = e.target.value;
														setSelectedField({
															...selectedField,
															options: newOptions,
														});
													}}
												/>
												<Button
													variant='ghost'
													size='sm'
													onClick={() => {
														const newOptions = selectedField.options?.filter(
															(_, i) => i !== index
														);
														setSelectedField({
															...selectedField,
															options: newOptions,
														});
													}}
												>
													<Trash2 className='h-4 w-4' />
												</Button>
											</div>
										))}
										<Button
											variant='outline'
											size='sm'
											className='w-full'
											onClick={() => {
												setSelectedField({
													...selectedField,
													options: [...(selectedField.options || []), ''],
												});
											}}
										>
											<Plus className='mr-2 h-4 w-4' />
											Add Option
										</Button>
									</div>
								</div>
							)}
							<div className='flex items-center gap-4'>
								<div className='flex items-center space-x-2'>
									<Switch
										id='required'
										checked={selectedField.required}
										onCheckedChange={checked =>
											setSelectedField({ ...selectedField, required: checked })
										}
									/>
									<Label htmlFor='required'>Required</Label>
								</div>
								<div className='flex items-center space-x-2'>
									<Switch
										id='disabled'
										checked={selectedField.disabled}
										onCheckedChange={checked =>
											setSelectedField({ ...selectedField, disabled: checked })
										}
									/>
									<Label htmlFor='disabled'>Disabled</Label>
								</div>
							</div>
							<Button onClick={() => updateField(selectedField)}>Save Changes</Button>
						</div>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default CustomForms;
