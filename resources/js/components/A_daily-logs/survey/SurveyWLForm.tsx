import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link, router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import axios from 'axios';
import { RefreshCcw, SquareArrowOutUpRight } from 'lucide-react';
import { AppTextAreaField } from '@/components/A_shared/AppTextAreaField';

interface SurveyQuestion {
	id: number;
	question: string;
	answers?: string;
	answer?: string;
	description: string;
	attachments: File | null;
	required: boolean;
}

interface SurveyWLFormProps {
	projectId: number;
	dailyLogId: number | string;
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
	existingSurvey?: any;
}

export default function SurveyWLForm({ projectId, dailyLogId, setOpen, existingSurvey }: SurveyWLFormProps) {
	const [loading, setLoading] = useState(false);
	const [questions, setQuestions] = useState<SurveyQuestion[]>([]);
	const [isFetching, setIsFetching] = useState(false);
	const { project } = usePage().props as unknown as { project: any };

	useEffect(() => {
		if (existingSurvey && existingSurvey.questions) {
			const formattedQuestions = existingSurvey.questions.map((q: any) => ({
				id: q.id,
				question: q.question,
				answers: q.answer,
				description: q.description,
				attachments: null,
				required: q.required,
			}));
			setQuestions(formattedQuestions);
		}
	}, [existingSurvey]);

	const handleQuestionChange = (id: number, field: string, value: string | File | null) => {
		setQuestions(
			questions.map(q => {
				if (q.id !== id) return q;
				if (field === 'file') {
					return { ...q, attachments: value as File | null };
				}
				return { ...q, [field]: value };
			})
		);
	};

	const handleSubmit = async () => {
		setLoading(true);

		const formData = new FormData();
		formData.append('project_id', projectId.toString());
		formData.append('daily_log_id', dailyLogId.toString());
		if (existingSurvey) {
			formData.append('survey_id', existingSurvey.id.toString());
		}

		questions.forEach((question, index) => {
			formData.append(`surveys[${index}][question]`, question.question);
			formData.append(`surveys[${index}][answers]`, question.answers || '');
			formData.append(`surveys[${index}][description]`, question.description);
			formData.append(`surveys[${index}][required]`, question.required ? 'true' : 'false');

			if (question.attachments) {
				formData.append(`surveys[${index}][attachments]`, question.attachments);
			}
			if (existingSurvey) {
				formData.append(`surveys[${index}][id]`, question.id.toString());
			}
		});

		const url = existingSurvey ? 'update-survey' : 'add-survey';
		router.post(existingSurvey ? route(url, { id: existingSurvey.id }) : route(url), formData, {
			onSuccess: () => {
				Toast.success(existingSurvey ? 'Survey updated successfully' : 'Survey added successfully');
				setOpen(false);
			},
			onError: errors => {
				Toast.error(
					Object.values(errors)[0] || (existingSurvey ? 'Failed to update survey' : 'Failed to add survey')
				);
			},
			onFinish: () => {
				setLoading(false);
			},
		});
	};

	const getDynamicData = async () => {
		try {
			setIsFetching(true);
			const res = await axios.get(`/dynamic-forms/daily_log_survey_form?project_id=${projectId}`);
			if (res.data?.form_fields) {
				const parsed = JSON.parse(res.data.form_fields);

				const structuredData = parsed.map((item: any, idx: number) => {
					const questionField = item.fields.find((f: any) => f.type === 'question');
					const dropdownField = item.fields.find((f: any) => f.type === 'dropdown');
					const fileFieldExists = item.fields.some((f: any) => f.type === 'file');
					const descriptionField = item.fields.find((f: any) => f.type === 'description');

					return {
						id: item.id || `${Date.now()}_${idx + 1}`,
						question: questionField?.label || '',
						answers: '',
						attachments: null,
						description: '',
						required: questionField?.required || false,
						showFile: fileFieldExists,
						showDescription: !!descriptionField,
						disabledQuestion: questionField?.disabled || false,
						disabledDropdown: dropdownField?.disabled || false,
					};
				});

				setQuestions(structuredData);
			} else {
				setQuestions([]);
			}
		} catch (error) {
			console.error('Error fetching dynamic form data:', error);
			setQuestions([]);
		} finally {
			setIsFetching(false);
		}
	};

	useEffect(() => {
		if (!existingSurvey) {
			getDynamicData();
		}
	}, []);

	return (
		<>
			<div className='mx-2 mt-2 max-h-[80vh] overflow-y-auto rounded-lg bg-white shadow'>
				{!existingSurvey && (
					<div className='flex items-center justify-end p-4'>
						<Button variant='outline' size='sm' className='flex items-center' onClick={getDynamicData}>
							<RefreshCcw className={`${isFetching ? 'animate-spin' : ''} mr-1 h-4 w-4`} />
						</Button>
					</div>
				)}
				{!questions || questions.length === 0 ? (
					<div className='flex items-center justify-center p-6'>
						<Link
							href={route('settings.survey-template')}
							target='_blank'
							className='flex items-center text-sm font-medium text-blue-700'
						>
							Customize your Survey Form
							<SquareArrowOutUpRight className='ml-1 size-4 text-blue-700' />
						</Link>
					</div>
				) : (
					questions.map((q, index) => (
						<div key={q.id} className='grid grid-cols-2 gap-x-4 gap-y-5 border-b p-6'>
							<div className='col-span-full flex justify-between text-sm font-bold capitalize'>
								<span>
									{index + 1}. {q.question}
									{q.required && <span className='text-red-500'> *</span>}
								</span>
							</div>

							<div>
								<Select
									onValueChange={value => handleQuestionChange(q.id, 'answers', value)}
									defaultValue={q.answers || undefined}
									disabled={loading}
								>
									<SelectTrigger className='w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
										<SelectValue placeholder='Select Answer' />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value='Yes'>Yes</SelectItem>
										<SelectItem value='No'>No</SelectItem>
										<SelectItem value='N/A'>N/A</SelectItem>
									</SelectContent>
								</Select>
							</div>

							<div>
								<Input
									id={`upload-${q.id}`}
									type='file'
									onChange={e => handleQuestionChange(q.id, 'file', e.target.files?.[0] || null)}
									disabled={loading}
									className={loading ? 'opacity-50' : ''}
									required={q.required}
								/>
							</div>

							<div className='col-span-full'>
								<AppTextAreaField
									label=''
									id={`description-${q.id}`}
									placeholder='Enter Description..'
									value={q.description}
									onChange={e => handleQuestionChange(q.id, 'description', e.target.value)}
									disabled={loading}
								/>
							</div>
						</div>
					))
				)}
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button
					variant='default'
					className={'w-full capitalize' + (loading ? ' opacity-50' : '')}
					onClick={handleSubmit}
					disabled={loading}
				>
					{loading ? 'Saving...' : existingSurvey ? 'Update' : 'Save'}
				</Button>
			</div>
		</>
	);
}
