import React from 'react';
import AppTable from '@/components/A_shared/AppTable';

interface Incidents {
	type: string;
	classification: string;
	people_involved: number;
	description: number;
}

const TABLE_HEADERS: { key: keyof Incidents; label: string }[] = [
	{ key: 'type', label: 'Type' },
	{ key: 'classification', label: 'Classification' },
	{ key: 'people_involved', label: 'People Involved' },
	{ key: 'description', label: 'Description' },
];

const INCIDENTS = [
	{id: 1, type: 'Type', classification: 'Classification', people_involved: 1, description: 'Description'},
	{id: 2, type: 'Type', classification: 'Classification', people_involved: 2, description: 'Description'},
	{id: 3, type: 'Type', classification: 'Classification', people_involved: 3, description: 'Description'},
]

export default function IncidentAccidentsWLList() {
	return (
		<div className='border-t border-gray-200'>
			<AppTable headers={TABLE_HEADERS} data={INCIDENTS} />
		</div>
	);
}
