import React, { useState } from 'react';
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import SurveyTemplateForm from '@/components/settings/SurveyTemplate/SurveyTemplateForm';
import { router, usePage } from '@inertiajs/react';
import SelectProjectList from '@/components/A_daily-logs/people/SelectProjectList';
import { Toast } from '@/utils/toast';
import { ProjectSurvey } from '@/interface/projectmanagement.interface';
import Pagination from '@/components/A_shared/Pagination';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';

export interface SurveyTemplate {
	id: number;
	title: string;
	description?: string;
	projects?: string;
	created_at: string;
	updated_at: string;
}
interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

const TABLE_HEADERS: { key: keyof SurveyTemplate | 'actions'; label: string }[] = [
	{ key: 'title', label: 'Title' },
	{ key: 'description', label: 'Description' },
	{ key: 'projects', label: 'Projects' },
	{ key: 'actions', label: 'Action' },
];

export default function SurveyTemplateList() {
	type SurveyModule = {
		id: number;
		name: string;
		description: string;
		project_id?: number;
		module_name: string;
		form_fields: string;
		created_by: number;
		updated_by: number | null;
		created_at: string;
		updated_at: string;
		project_survey: ProjectSurvey[];
	};


	const { surveyModule, projectCount } = usePage().props as unknown as {
		surveyModule: SurveyModule[];
		projectCount: number;
	};

	const [open, setOpen] = useState<number | null>(null);
	const [editSurveyTemplate, setEditSurveyTemplate] = useState<SurveyTemplate | null>(null);
	const [openSurveyTemplateDrawer, setOpenSurveyTemplateDrawer] = React.useState(false);
	const [deleteSurveyTemplate, setDeleteSurveyTemplate] = useState(false);
	const [openProjectDrawer, setOpenProjectDrawer] = useState(false);
	const [selectedTemplateId, setSelectedTemplateId] = useState<any>({});
	const { auth } = usePage<{ auth: Auth }>().props;

		// Return null if user has no access
		if (auth.user.permissions.includes('survey_template.none')) {
			return null;
		}

		// Read-only mode
		const isReadOnly = auth.user.permissions.includes('survey_template.read-only');



	const handleDelete = (id: number) => {
		setOpen(id);
		router.delete(route('settings.delete-survey-template', { id }), {
			onBefore: () => {
				setDeleteSurveyTemplate(true);
			},
			onSuccess: () => {
				Toast.success('Survey template deleted successfully');
			},
			onError: () => {
				Toast.error('Failed to delete survey template');
			},
			onFinish: () => {
				setOpen(null);
				setDeleteSurveyTemplate(false);
			},
		});
	};

	return (
		<div className='border border-gray-200'>
			<Table>
				<TableHeader className={'bg-gray-100'}>
					<TableRow className={'text-xs/6 font-bold uppercase'}>
						{TABLE_HEADERS.map(header => (
							<TableHead className={'pl-8 font-semibold text-gray-700'} key={String(header.key)}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{surveyModule.map(survey => (
						<TableRow key={survey.id}>
							<TableCell className={'pl-8 text-gray-900'}>{survey?.name || '-'}</TableCell>
							<TableCell className={'pl-8 text-gray-900'}>{survey?.description || '-'}</TableCell>
							<TableCell
								className={'cursor-pointer pl-8 text-gray-900 hover:underline'}
								onClick={() => {
									setSelectedTemplateId(survey);
									setOpenProjectDrawer(true);
								}}
							>
								{`${survey.project_survey.length} of ${projectCount}`}
							</TableCell>
							<TableCell className={'flex space-x-6 pl-8 text-gray-900'}>
								{!isReadOnly && (
									<>
										<div
											className='text-success cursor-pointer font-semibold'
											onClick={() => {
												router.visit(`/settings/survey-template/edit/${survey.id}`);
											}}

								>
									<PencilSquareIcon className='h-5 w-5 text-gray-500' />
								</div>
								<AlertDialog
									open={open === survey.id}
									onOpenChange={() => {
										setOpen(survey.id);
									}}
								>
									<AlertDialogTrigger asChild>
										<div className='cursor-pointer font-semibold text-destructive'>
											<TrashIcon className='h-5 w-5 text-gray-500' />
										</div>
									</AlertDialogTrigger>
									<AlertDialogContent>
										<AlertDialogHeader>
											<AlertDialogTitle>Are you sure?</AlertDialogTitle>
											<AlertDialogDescription>
												This action cannot be undone. This will permanently delete this surveyTemplate.
											</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AppOutlineButton
												disabled={deleteSurveyTemplate}
												className={` ${deleteSurveyTemplate ? 'opacity-50' : ''}`}
												title='Cancel'
												onClick={() => setOpen(null)}
											/>
											<AppButtonSolid
												disabled={deleteSurveyTemplate}
												className={` ${deleteSurveyTemplate ? 'opacity-50' : ''}`}
												title={deleteSurveyTemplate ? 'Deleting...' : 'Delete'}
												onClick={() => handleDelete(survey.id)}
											/>
										</AlertDialogFooter>
									</AlertDialogContent>
								</AlertDialog>
							</>
						)}
					</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
			<Pagination baseUrl='/settings/survey-template' totalItems={surveyModule.length} />


			<DrawerWrapperRight
				open={openSurveyTemplateDrawer}
				setOpen={setOpenSurveyTemplateDrawer}
				title='Edit Survey Template'
				children={<SurveyTemplateForm setOpen={setOpenSurveyTemplateDrawer} editSurveyTemplate={editSurveyTemplate} />}
			/>

			<DrawerWrapperRight
				open={openProjectDrawer}
				setOpen={setOpenProjectDrawer}
				title='Select Project'
				children={
					<SelectProjectList
						type='survey'
						existingProjectIds={selectedTemplateId?.project_survey?.map((project: any) => project.project_id) || []}
						selectedTemplateId={selectedTemplateId?.id}
						setOpen={setOpenProjectDrawer}
					/>
				}
			/>
		</div>
	);
}
