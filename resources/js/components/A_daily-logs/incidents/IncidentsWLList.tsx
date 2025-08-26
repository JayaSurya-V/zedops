import React from 'react';
import AppTable from '@/components/A_shared/AppTable';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ShimmerRows } from '@/components/A_shared/Shimmer';

interface Incident {
	id: number;
	project_id: number;
	incident_name: string;
	status: string;
	recordable: number;
	attachments: string;
	incident_date: string;
	incident_time: string;
	illness_injury_type: string;
	incident_location: string;
	employee_ids: string;
	date_of_hire: string;
	injury_description: string;
	activity_prior: string;
	incident_recount: string;
	body_effect: string;
	harm_source: string;
	treated_in_er: string;
	hospitalized: string;
	incident_outcome: string;
	days_away_from_work: number;
	job_transfer_days: number;
	date_of_death: string;
	created_at: string;
	updated_at: string;
}

const TABLE_HEADERS: { key: keyof Incident | 'actions'; label: string }[] = [
	{ key: 'incident_name', label: 'Incident Name' },
	{ key: 'incident_date', label: 'Incident Date' },
	{ key: 'incident_time', label: 'Incident Time' },
	{ key: 'incident_location', label: 'Location' },
	{ key: 'illness_injury_type', label: 'Illness/Injury Type' },
	{ key: 'recordable', label: 'Recordable' },
	{ key: 'incident_outcome', label: 'Incident Outcome' },
];

const getStatusColor = (status: number): string => {
	const colors: Record<number, string> = {
		1: 'bg-green-800 text-white',
		0: 'bg-destructive text-white',
	};
	return colors[status] || 'bg-gray-100 text-gray-800';
};

const formatIncidentDate = (dateString: string): string => {
	return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).format(
		new Date(dateString)
	);
};

export default function IncidentsWLList({ incidents, isLoading }: { incidents: Incident[]; isLoading: boolean }) {
	return (
		<div className='border-t border-gray-200'>
			<Table className='table-fixed'>
				<TableHeader className={'border-t border-gray-200 bg-gray-100'}>
					<TableRow className={'text-xs/6 font-bold uppercase'}>
						{TABLE_HEADERS.map(header => (
							<TableHead className={'pl-8 font-semibold text-gray-700'} key={String(header.key)}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{isLoading ? (
						<ShimmerRows />
					) : incidents.length > 0 ? (
						incidents.map((incident, index) => (
							<TableRow key={index}>
								<TableCell className={'pl-8 text-gray-900'}>{incident.incident_name}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{formatIncidentDate(incident?.incident_date)}
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>{incident.incident_time}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>{incident.incident_location}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>{incident.illness_injury_type}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									<div
										className={`${getStatusColor(incident.recordable)} inline-block rounded-full px-2 py-1 text-xs font-semibold`}
									>
										{incident.recordable ? 'Yes' : 'No'}
									</div>
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>{incident.incident_outcome}</TableCell>
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={TABLE_HEADERS.length} className='h-24 text-center'>
								No records found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
