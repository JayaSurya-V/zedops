import React, { Suspense, useEffect, useState } from 'react';
import ProjectTeamList from '@/components/A_project-management/manage-projects/project-team/ProjectTeamList';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import AddProjectTeam from '@/components/A_project-management/manage-projects/project-team/AddProjectTeam';
import { Button } from '@/components/ui/button';
import { User, Role, Person, GroupedUsers, Project } from '@/interface/projectmanagement.interface';
import { AlertCircleIcon, PlusIcon } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import AddUpdateProjectTeam from '@/components/A_project-management/manage-projects/project-team/AddUpdateProjectTeam';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
export default function ProjectTeamMain() {
	const { project, users, roles, existingUser, auth } = usePage().props as unknown as {
		project: Project | null;
		users?: GroupedUsers | null;
		roles?: Role[] | null;
		existingUser?: User[] | null;
		auth: {
			user: {
				permissions: string[];
			};
		};
	};
	const [addTeamSelected, setAddTeamSelected] = useState(false);
	const [teamChanges, setTeamChanges] = useState<{ added: number[]; removed: number[] }>({ added: [], removed: [] });
	const [roleChanges, setRoleChanges] = useState<{ roleId: number; userId: number }[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleSave = async () => {
		setIsSubmitting(true);
		await router.post(
			'/projects/assign-user',
			{ added: teamChanges.added || [], removed: teamChanges.removed || [], projectId: project?.id, roleChanges },
			{
				onSuccess: () => {
					Toast.success('Team updated successfully');
					setAddTeamSelected(false);
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || 'Failed to update team');
				},
				onFinish: () => {
					setIsSubmitting(false);
				},
			}
		);
	};

	useEffect(() => {
		if (teamChanges.added.length !== 0 || teamChanges.removed.length !== 0 || roleChanges.length !== 0) {
			setAddTeamSelected(true);
		} else if (teamChanges.added.length === 0 && teamChanges.removed.length === 0 && roleChanges.length === 0) {
			setAddTeamSelected(false);
		}
	}, [teamChanges, roleChanges]);

	return (
		<div className='mx-auto items-start justify-between gap-x-8 gap-y-4 bg-gray-100 px-6 py-3'>
			<Suspense fallback={<div>Loading...</div>}>
				<div className='mb-6 mt-1 pl-2 sm:flex sm:items-center'>
					<div className='sm:flex-auto'>
						<h1 className='text-xl font-bold text-gray-900'>{addTeamSelected && 'Add '} Project Team</h1>
						<p className='mt-2 text-sm text-gray-700'>Manage project team members</p>
					</div>
					<div className='mt-4 flex sm:ml-16 sm:mt-0 sm:flex-none'>
						{/* {!addTeamSelected ? (
							<AppButtonSolid className={'capitalize'} onClick={() => setAddTeamSelected(true)} title={`Add Team`}>
								<PlusIcon className='mr-2 mt-0.5 size-4' />
							</AppButtonSolid>
						) : (
							<div className='flex'>
								<AppButtonOutline
									className={'mr-2 capitalize'}
									onClick={() => setAddTeamSelected(false)}
									title={`Cancel`}
								/>

								<AppButtonSolid className={'capitalize'} onClick={() => handleSave()} title={`Save`} />
							</div>
						)} */}

						{!auth.user.permissions.includes('projects.team.read-only') && addTeamSelected && (
							<div className='flex'>
								<Button
									variant='outline'
									disabled={isSubmitting}
									className='mr-2'
									onClick={() => setAddTeamSelected(false)}
								>
									Cancel
								</Button>

								<Button disabled={isSubmitting} onClick={() => handleSave()}>
									{isSubmitting ? 'Saving...' : 'Save'}
								</Button>
							</div>
						)}
					</div>
				</div>

				{auth.user.permissions.includes('projects.team.read-only') && addTeamSelected && (
					<Alert variant='destructive'>
						<AlertCircleIcon />
						<AlertTitle>You don't have permission to add team members.</AlertTitle>
						<AlertDescription>
							<p>Please contact your administrator to add team members.</p>
						</AlertDescription>
					</Alert>
				)}

				{/* {!addTeamSelected ? <ProjectTeamList /> : <AddProjectTeam />} */}
				<AddUpdateProjectTeam
					users={users || {}}
					addTeamSelected={addTeamSelected}
					existingUser={existingUser || []}
					projectId={project?.id || null}
					roles={roles || []}
					teamChanges={teamChanges}
					setTeamChanges={setTeamChanges}
					roleChanges={roleChanges}
					setRoleChanges={setRoleChanges}
				/>
			</Suspense>
		</div>
	);
}
