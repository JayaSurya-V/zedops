import React, { useState } from 'react';
import { Type, FileText, AlignLeft, List, Trash2, Settings, Plus, Save, Eye, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Toast } from '@/utils/toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { router, usePage } from '@inertiajs/react';
import { TrashIcon } from '@heroicons/react/24/solid';

interface Field {
	label: string;
	description: string;
	placeholder: string;
	className: string;
	name: string;
	type: 'question' | 'dropdown' | 'file' | 'description';
	required: boolean;
	disabled: boolean;
	options?: string[];
	value?: string;
	setId?: string;
}

type FieldType = Field['type'];

const fieldIcons: Record<FieldType, React.ReactNode> = {
	question: <Type className='h-4 w-4' />,
	dropdown: <List className='h-4 w-4' />,
	file: <FileText className='h-4 w-4' />,
	description: <AlignLeft className='h-4 w-4' />,
};

const defaultQuestionSet: Field[] = [
	{
		label: 'Question',
		description: '',
		placeholder: '',
		className: '',
		name: `question_${Date.now()}`,
		type: 'question',
		required: false,
		disabled: false,
	},
	{
		label: 'Dropdown',
		description: '',
		placeholder: 'Select answer',
		className: '',
		name: `dropdown_${Date.now()}`,
		type: 'dropdown',
		required: false,
		disabled: false,
		options: ['Yes', 'No', 'N/A'],
	},
	{
		label: 'File Upload',
		description: '',
		placeholder: '',
		className: '',
		name: `file_${Date.now()}`,
		type: 'file',
		required: false,
		disabled: false,
	},
	{
		label: 'Description',
		description: '',
		placeholder: '',
		className: '',
		name: `description_${Date.now()}`,
		type: 'description',
		required: false,
		disabled: false,
	},
];

interface FieldSet {
	id: string;
	fields: Field[];
}

const SurveyForms: React.FC<{ moduleName: string }> = ({ moduleName }) => {
	const { survey_module } = usePage().props as unknown as { survey_module: any };

	const [fieldSets, setFieldSets] = useState<FieldSet[]>(
		survey_module?.form_fields ? JSON.parse(survey_module?.form_fields) : []
	);
	const [selectedField, setSelectedField] = useState<Field | null>(null);
	const [showFieldDialog, setShowFieldDialog] = useState(false);
	const [activeTab, setActiveTab] = useState<'builder' | 'preview'>('builder');
	const [loadingSaveForm, setLoadingSaveForm] = useState<boolean>(false);
	const [changedFields, setChangedFields] = useState<boolean>(false);
	const [formInfo, setFormInfo] = useState({
		name: survey_module?.name || '',
		description: survey_module?.description || '',
	});

	const addNewSet = () => {
		const timestamp = Date.now();
		const newFields = defaultQuestionSet.map(f => ({ ...f, name: `${f.type}_${timestamp}` }));
		const newSet: FieldSet = { id: timestamp.toString(), fields: newFields };
		setFieldSets([...fieldSets, newSet]);
		setChangedFields(true);
	};

	const deleteFieldSet = (setId: string) => {
		setFieldSets(prev => prev.filter(set => set.id !== setId));
		setChangedFields(true);
	};

	const updateField = (updatedField: Field) => {
		if (selectedField) {
			setFieldSets(prevSets =>
				prevSets.map(set => ({
					...set,
					fields: set.fields.map(field =>
						field.name === selectedField.name && set.id === selectedField.setId ? updatedField : field
					),
				}))
			);
		}
		setShowFieldDialog(false);
		setSelectedField(null);
		setChangedFields(true);
	};

	const handleSubmit = () => {
		setLoadingSaveForm(true);

		const url = survey_module?.id ? 'dynamic-forms.update' : 'dynamic-forms.create';
		const method = survey_module?.id ? 'put' : 'post';

		router[method](
			route(url),
			{
				form_fields: JSON.stringify(fieldSets),
				module_name: moduleName,
				id: survey_module?.id ?? null,
				...formInfo,
			},
			{
				onSuccess: () => {
					Toast.success(`Survey form ${survey_module?.id ? 'updated' : 'created'} successfully`);
					setLoadingSaveForm(false);
					router.visit(route('settings.survey-template'));
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || `Failed to ${survey_module?.id ? 'update' : 'create'} survey form`);
					setLoadingSaveForm(false);
				},
				onFinish: () => {
					setChangedFields(false);
				},
			}
		);
	};

	const handleInfoChanges = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormInfo(prev => ({ ...prev, [name]: value }));
		setChangedFields(true);
	};

	const renderPreviewField = (field: Field) => {
		switch (field.type) {
			case 'description':
				return <Textarea disabled={field.disabled} required={field.required} />;
			case 'dropdown':
				return (
					<Select disabled={field.disabled}>
						<SelectTrigger disabled={field.disabled} aria-required={field.required}>
							<SelectValue placeholder={field.placeholder || 'Select answer'} />
						</SelectTrigger>
						<SelectContent>
							{field.options?.map((opt, i) => (
								<SelectItem key={i} value={opt}>
									{opt}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				);
			case 'file':
				return <Input type='file' disabled={field.disabled} required={field.required} />;
			default:
				return null;
		}
	};

	return (
		<div className='flex h-full gap-4'>
			<Card className='w-64 flex-shrink-0'>
				<CardContent className='p-4'>
					<div className='grid gap-2 py-2'>
						<Input
							id='title'
							placeholder='Enter title'
							value={formInfo.name}
							onChange={handleInfoChanges}
							name='name'
						/>
						<Textarea
							id='description'
							placeholder='Enter description'
							value={formInfo.description}
							onChange={handleInfoChanges}
							name='description'
						/>
					</div>
					<h3 className='mb-4 font-semibold'>Add New Set</h3>
					<Button onClick={addNewSet} variant='outline' className='w-full justify-start gap-2'>
						<Plus className='h-4 w-4' />
						Add Question
					</Button>
				</CardContent>
			</Card>
			<div className='flex-1'>
				<Tabs defaultValue='builder' onValueChange={v => setActiveTab(v as any)} className='w-full'>
					<div className='mb-4 flex items-center justify-between'>
						<TabsList>
							<TabsTrigger value='builder' className='gap-2'>
								<Settings className='h-4 w-4' /> Builder
							</TabsTrigger>
							<TabsTrigger value='preview' className='gap-2'>
								<Eye className='h-4 w-4' /> Preview
							</TabsTrigger>
						</TabsList>
						<Button disabled={!changedFields} onClick={handleSubmit} className='gap-2'>
							{loadingSaveForm ? <Loader2 className='h-4 w-4 animate-spin' /> : <Save className='h-4 w-4' />}
							{survey_module?.id
								? loadingSaveForm
									? 'Updating...'
									: 'Update form'
								: loadingSaveForm
									? 'Saving...'
									: 'Save form'}
						</Button>
					</div>

					<TabsContent value='builder'>
						<Card>
							<CardContent className='p-6'>
								{fieldSets.length === 0 ? (
									<p className='text-center text-gray-500'>Click 'Add Question Set' to start building your survey</p>
								) : (
									<div className='space-y-6'>
										{fieldSets.map((set, idx) => (
											<Card key={set.id} className='border-2 p-4'>
												<div className='mb-4 flex items-center justify-between'>
													<h3 className='font-semibold'>Question {idx + 1}</h3>
													<Button variant='ghost' size='sm' onClick={() => deleteFieldSet(set.id)}>
														<TrashIcon className='h-4 w-4 text-gray-500' />
													</Button>
												</div>
												<div className='space-y-4'>
													{set?.fields
														?.filter(
															field =>
																field.type !== 'description' && field.type !== 'file' && field.type !== 'dropdown'
														)
														.map(field => (
															<Card key={field.name}>
																<CardContent className='flex items-center justify-between p-4'>
																	<div className='flex items-center gap-3'>
																		{fieldIcons[field.type]}
																		<div>
																			<p className='font-medium'>{field.label}</p>
																			<p className='text-sm text-gray-500'>{field.type}</p>
																		</div>
																	</div>
																	<div className='flex gap-2'>
																		{field.type !== 'file' && field.type !== 'description' && (
																			<Button
																				variant='ghost'
																				size='sm'
																				onClick={() => {
																					setSelectedField({ ...field, setId: set.id });
																					setShowFieldDialog(true);
																				}}
																			>
																				<Settings className='h-4 w-4' />
																			</Button>
																		)}
																	</div>
																</CardContent>
															</Card>
														))}
												</div>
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
								<CardTitle>Survey Preview</CardTitle>
							</CardHeader>
							<CardContent className='p-6'>
								{fieldSets.length === 0 ? (
									<p className='text-center text-gray-500'>Add fields to preview the form</p>
								) : (
									<form className='space-y-8' onSubmit={e => e.preventDefault()}>
										{fieldSets.map((set, idx) => (
											<div key={set.id} className='space-y-6'>
												<h3 className='text-lg font-semibold'>Question {idx + 1}</h3>
												<Card className='p-6'>
													{set.fields.map(field => (
														<div key={field.name} className='mb-6 space-y-2'>
															<Label htmlFor={field.name}>
																{field.label} {field.required && <span className='text-destructive'>*</span>}
															</Label>
															{field.description && (
																<p className='text-sm text-muted-foreground'>{field.description}</p>
															)}
															{renderPreviewField(field)}
														</div>
													))}
												</Card>
											</div>
										))}
									</form>
								)}
							</CardContent>
						</Card>
					</TabsContent>
				</Tabs>
			</div>

			{/* Edit Dialog */}
			<Dialog open={showFieldDialog} onOpenChange={setShowFieldDialog}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit Field</DialogTitle>
					</DialogHeader>
					{selectedField && (
						<div className='grid gap-4 py-4'>
							{selectedField.type !== 'dropdown' && (
								<div className='grid gap-2'>
									<Label htmlFor='label'>Label</Label>
									<Input
										id='label'
										value={selectedField.label}
										onChange={e => setSelectedField({ ...selectedField, label: e.target.value })}
										disabled={selectedField.type === 'description'}
									/>
								</div>
							)}
							{selectedField.type === 'dropdown' && (
								<div className='grid gap-2'>
									<Label>Options</Label>
									{selectedField.options?.map((opt, idx) => <Input key={idx} value={opt} disabled />)}
								</div>
							)}
							{selectedField.type !== 'dropdown' && (
								<div className='flex items-center gap-4'>
									<div className='flex items-center space-x-2'>
										<Switch
											id='required'
											checked={selectedField.required}
											onCheckedChange={checked => setSelectedField({ ...selectedField, required: checked })}
										/>
										<Label htmlFor='required'>Required</Label>
									</div>
									<div className='flex items-center space-x-2'>
										<Switch
											id='disabled'
											checked={selectedField.disabled}
											onCheckedChange={checked => setSelectedField({ ...selectedField, disabled: checked })}
										/>
										<Label htmlFor='disabled'>Disabled</Label>
									</div>
								</div>
							)}
							<Button onClick={() => updateField(selectedField)}>Save Changes</Button>
						</div>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default SurveyForms;
