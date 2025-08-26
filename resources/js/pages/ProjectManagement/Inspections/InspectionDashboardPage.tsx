import _app from '@/pages/_app';
import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';
import { router } from '@inertiajs/react';
import InspectionReportTable from '@/components/A_project-management/inspections/AllInspectionListView';
import { Inspection } from '@/interface/inspection.interface';
import StartInspectionList from '@/components/A_project-management/inspections/StartInspectionList';
import { useProjectStore } from '@/stores';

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
export default function InspectionDashboardPage({
	inspections,
	auth,
}: {
	inspections: { data: Inspection[] };
	auth: Auth;
}) {
	const [openCreateInspection, setOpenCreateInspection] = useState(false);
	const { selectedProject } = useProjectStore();
	// If user has no inspection permissions, return null
	if (auth.user.permissions.includes('inspection.none')) {
		return null;
	}
	const handleCreateInspectionNavigation = () => {
		setOpenCreateInspection(true);
		router.visit('/project-management/inspections/create', {
			onFinish: () => setOpenCreateInspection(false),
		});
	};

	// Check if user has read-only permissions
	const isReadOnly = auth.user.permissions.includes('inspection.read-only');

	return (
		<>
			<Head title='Inspection Dashboard' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold capitalize tracking-tight'>
							Inspection Dashboard{' '}
							<span className='text-lg'>
								{' '}
								{selectedProject?.project_name ? `for ${selectedProject?.project_name} project` : ''}
							</span>
						</h2>
						<p className='text-muted-foreground'>
							Inspect your projects and get insights into their status and progress.
						</p>
					</div>
					{!isReadOnly && (
						<div className='flex items-center gap-4'>
							<Button
								variant='outline'
								onClick={() => {
									router.visit(route('settings.inspection-template'));
								}}
							>
								<Settings className='mr-2 h-4 w-4' />
								Configure Inspection Template
							</Button>
							{/* <Button onClick={handleCreateInspectionNavigation}>
								{openCreateInspection ? (
									<Loader2 className='mr-2 h-4 w-4 animate-spin' />
								) : (
									<Plus className='mr-2 h-4 w-4' />
								)}
								New Inspection
							</Button> */}
						</div>
					)}
				</div>

				<div className='grid grid-cols-7 gap-4'>
					<Card className='col-span-7'>
						<CardHeader>
							<CardTitle>Create Inspection</CardTitle>
							<CardDescription>Select a project and create a new inspection for it.</CardDescription>
						</CardHeader>
						<CardContent>
							<StartInspectionList />
						</CardContent>
					</Card>
				</div>

				<div className='grid grid-cols-7 gap-4'>
					<Card className='col-span-7'>
						<CardHeader>
							<CardTitle>Completed Inspection</CardTitle>
							<CardDescription>View and manage all completed inspections for your projects.</CardDescription>
						</CardHeader>
						<CardContent>
							<InspectionReportTable inspections={inspections} auth={auth} />
						</CardContent>
					</Card>
				</div>
			</div>
		</>
	);
}

InspectionDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
