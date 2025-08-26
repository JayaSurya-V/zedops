import _app from '@/pages/_app';
import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Plus, Loader2 } from 'lucide-react';
import { router } from '@inertiajs/react';
import IncidentReportTable from '@/components/A_project-management/incidents/AllIncidentListView';
import { Incident } from '@/interface/incident.interface';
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

export default function IncidentDashboardPage({ incidents, auth }: { incidents: { data: Incident[] }; auth: Auth }) {
	const [createIncidentOpen, setCreateIncidentOpen] = useState(false);
	const { selectedProject } = useProjectStore();
	// If user has no incident permissions, return null
	if (auth.user.permissions.includes('incident.none')) {
		return null;
	}

	// Check if user has read-only permissions
	const isReadOnly = auth.user.permissions.includes('incident.read-only');

	const handleCreateNavigation = () => {
		setCreateIncidentOpen(true);
		router.visit('/project-management/incidents/create', {
			onFinish: () => {
				setCreateIncidentOpen(false);
			},
		});
	};

	return (
		<>
			<Head title='Incident Dashboard' />
			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='flex items-center justify-between space-y-2'>
					<div>
						<h2 className='text-3xl font-bold capitalize tracking-tight'>
							Incident Dashboard{' '}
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
							{/* <Button variant='outline'>
								<Download className='mr-2 h-4 w-4' />
								Export Report
							</Button> */}
							<Button onClick={handleCreateNavigation}>
								{createIncidentOpen ? (
									<Loader2 className='mr-2 h-4 w-4 animate-spin' />
								) : (
									<Plus className='mr-2 h-4 w-4' />
								)}
								New Incident
							</Button>
						</div>
					)}
				</div>

				<div className='grid grid-cols-7 gap-4'>
					<Card className='col-span-7'>
						<CardHeader>
							<CardTitle>All Incident</CardTitle>
							<CardDescription>View and manage all incidents for your projects.</CardDescription>
						</CardHeader>
						<CardContent>
							<IncidentReportTable incidents={incidents?.data} auth={auth} />
						</CardContent>
					</Card>
				</div>
			</div>
		</>
	);
}

IncidentDashboardPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
