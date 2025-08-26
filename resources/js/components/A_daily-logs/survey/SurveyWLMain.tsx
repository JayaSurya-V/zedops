import React, { useEffect, useState } from 'react';
import { ListTodo } from 'lucide-react';
import { Button } from '@/components/ui';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import SurveysWLList from '@/components/A_daily-logs/survey/SurveyWLList';
import { PencilIcon } from '@heroicons/react/24/solid';
import SurveyWLForm from '@/components/A_daily-logs/survey/SurveyWLForm';
import { DailyLog, Project, Survey } from '@/interface/projectmanagement.interface';
import axios from 'axios';
import { usePage } from '@inertiajs/react';
import { Loader } from '@/components/A_shared/loader';

export default function SurveysWLMain() {
	const { project, dailyLogDetails } = usePage().props as unknown as {
		project: Project;
		dailyLogDetails?: DailyLog;
	};
	const { auth } = usePage().props as unknown as { auth: { user: { permissions: string[] } } };
	const [openSurveyDrawer, setOpenSurveyDrawer] = React.useState(false);
	const [surveys, setSurveys] = React.useState<Survey>({} as Survey);
	const [isDrawerLoading, setIsDrawerLoading] = React.useState(false);
const [isLoading, setIsLoading] = useState(true);


	// Add permission checks
	const hasNoAccess = auth.user.permissions.includes('projects.dailylog.none');
	const isReadOnly = auth.user.permissions.includes('projects.dailylog.read-only');

	useEffect(() => {
		const fetchSurveys = async () => {
			if (openSurveyDrawer) {
				setIsDrawerLoading(true);
			} else {
				setIsLoading(true);
			}
			try {
				const surveyData = await axios.get(
					`/project-management/surveys?projectId=${project?.id}&logId=${dailyLogDetails?.id}`
				);
				if (surveyData.data) {
					setSurveys(surveyData.data.survey);
				}
			} catch (error) {
				console.error('Error fetching surveys:', error);
			} finally {
				setIsLoading(false);
				setIsDrawerLoading(false);
			}
		};

		if (project?.id && dailyLogDetails?.id) {
			fetchSurveys();
		}
	}, [project?.id, dailyLogDetails?.id, openSurveyDrawer]);

	if (hasNoAccess) {
		return null;
	}

	return (
		<div className='px-3'>
			<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2'>
				<div className='col-span-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
					<div className='my-auto flex items-center justify-between px-5 py-3'>
						<h3 className='flex text-base/7 font-semibold text-gray-900'>
							<ListTodo className='mr-3 mt-1 h-5 w-5' />
							Survey
						</h3>
						{!isReadOnly && (
							<div className='ml-auto'>
								<Button variant={'default'} onClick={() => setOpenSurveyDrawer(true)}>
									<PencilIcon className='mr-2 h-4 w-4' />
									{surveys?.questions?.length > 0 ? 'Edit Survey' : 'Add Survey'}
								</Button>
							</div>
						)}
					</div>
					{<SurveysWLList surveys={surveys?.questions || []} isReadOnly={isReadOnly} isLoading={isLoading} />}
				</div>
			</div>

			{!isReadOnly && (
				<DrawerWrapperRight
					open={openSurveyDrawer}
					setOpen={setOpenSurveyDrawer}
					title={surveys?.questions?.length > 0 ? 'Edit Survey' : 'Create Survey'}
				>
					{isDrawerLoading ? (
						<div className='flex h-full items-center justify-center'>
							<Loader />
						</div>
					) : (
						<SurveyWLForm
							existingSurvey={surveys}
							setOpen={setOpenSurveyDrawer}
							dailyLogId={dailyLogDetails?.id || ''}
							projectId={project?.id}
						/>
					)}
				</DrawerWrapperRight>
			)}
		</div>
	);
}
