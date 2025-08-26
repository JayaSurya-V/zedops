import React, { useState } from 'react';
import AppTable from '@/components/A_shared/AppTable';
import { TimeCard } from '@/interface/projectmanagement.interface';
import { format } from 'date-fns'; // Add this import for date formatting
import { calculateElapsedTime } from '@/helper/common';

interface EmployeeTimeCards {
	employee_name: string;
	cost_code: string;
	check_in: string;
	check_out: string;
	hours_worked: string;
	project_name: string; // Added project name
	status: string; // Added status
}

const TABLE_HEADERS: { key: keyof EmployeeTimeCards; label: string }[] = [
	{ key: 'employee_name', label: 'Employee Name' },
	{ key: 'project_name', label: 'Project' }, // Added project column
	{ key: 'cost_code', label: 'Cost Code' },
	{ key: 'check_in', label: 'Check In' },
	{ key: 'check_out', label: 'Check Out' },
	{ key: 'hours_worked', label: 'Hours Worked' },
	{ key: 'status', label: 'Status' }, // Added status column
];

export default function EmployeeTimeCardsWLList({ timeCardDetails }: { timeCardDetails: TimeCard[] }) {
	const [currentTime, setCurrentTime] = useState(new Date());
	const formattedData = timeCardDetails.map(card => ({
		id: card.id,
		employee_name: card?.creator?.name,
		project_name: card?.project?.project_name,
		cost_code: card.cost_code,
		check_in: card.check_in ? format(new Date(card.check_in), 'hh:mm a') : '-',
		check_out: card.check_out ? format(new Date(card.check_out), 'hh:mm a') : '-',
		hours_worked: card.check_in
			? (calculateElapsedTime(
					card?.check_in,
					card?.check_out || '',
					String(card?.paused_duration || ''),
					currentTime?.toISOString()
				) ?? '-')
			: '-',
		status: card.status.replace('_', ' ').toUpperCase(),
	}));

	return (
		<div className='border-t border-gray-200'>
			<AppTable headers={TABLE_HEADERS} data={formattedData} />
		</div>
	);
}
