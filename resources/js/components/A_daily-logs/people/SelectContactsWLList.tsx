import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui';
import axios from 'axios';
import { Link, router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useIncidentStore } from '@/stores/incidentStore';
import { DailyLog, Project } from '@/interface/projectmanagement.interface';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { Alert } from '@/components/ui/alert';

interface Person {
	id: number;
	name: string;
	user_id?: number;
	first_name?: string;
	last_name?: string;
	email: string;
}

export default function SelectContactsWLList({
	dailyLogId,
	projectId,
	existingUserIds,
	setOpen,
	type,
	equipmentUsedId,
}: {
	dailyLogId?: string | number;
	projectId?: string | number;
	existingUserIds?: number[];
	setOpen?: (open: boolean) => void;
	type?: 'people_onsite' | 'operators' | 'inspection' | 'incident' | 'work_log' | 'issues';
	equipmentUsedId?: number | null;
}) {
	const {
		setPeopleOnsite,
		peopleOnsite,
		setOperators,
		operators,
		setInspectionPeople,
		setWorkLogPeople,
		setIssuesPeople,
	} = useDailyLogStore();
	const { setIncidentPeople } = useIncidentStore();
	const { project, dailyLogDetails } = usePage().props as unknown as { project: Project; dailyLogDetails: DailyLog };
	const [selectedContacts, setSelectedContacts] = useState<number[]>(existingUserIds ? existingUserIds : []);
	const [people, setPeople] = useState<Person[]>([]);
	const [enableSave, setEnableSave] = useState(false);
	const [loading, setLoading] = useState(false);
	const [fetching, setFetching] = useState(false);
	const [convertUserAlert, setConvertUserAlert] = useState<number[]>([]);
	const [searchQuery, setSearchQuery] = useState('');

	const toggleSelect = (id: number, userId?: number) => {
		if (type !== 'inspection' && type !== 'incident') {
			const existingConvertUserAlert = new Set(convertUserAlert);
			if (!userId && existingConvertUserAlert.has(id)) {
				existingConvertUserAlert.delete(id);
			} else if (!userId && !existingConvertUserAlert.has(id)) {
				existingConvertUserAlert.add(id);
			}
			setConvertUserAlert(Array.from(existingConvertUserAlert));
		}
		const existing = new Set(selectedContacts);
		if (existing.has(id)) {
			existing.delete(id);
		} else {
			existing.add(id);
		}
		setSelectedContacts(Array.from(existing));
		setEnableSave(true);
	};

	useEffect(() => {
		const fetchUsers = async () => {
			setFetching(true); // Start fetching users
			try {
				const apiUrl = {
					people_onsite: `/all-employees`,
					operators: `/all-employees`,
					work_log: `/all-employees`,
					issues: `/all-employees`,
					inspection: '/people-management/all-users',
					incident: '/people-management/all-users',
				}[type as 'people_onsite' | 'operators' | 'inspection' | 'incident' | 'work_log' | 'issues'];
				const response = await axios.get(apiUrl);
				if (response.data && response.data.users) {
					setPeople(response.data.users);
				}
			} catch (error) {
				console.error('Error fetching users:', error);
			} finally {
				setFetching(false); // Stop fetching users once complete
			}
		};
		fetchUsers();
	}, [dailyLogId, projectId, type]);

	const handleSubmit = () => {
		setLoading(true);
		const daily_log_created_at = dailyLogDetails?.created_at
			? format(new Date(dailyLogDetails.created_at), 'MMMM do, yyyy h:mm a')
			: '';
		const apiData = {
			people_onsite: {
				url: `/project-management/${projectId}/daily-logs/${dailyLogId}/update-condition`,
				data: {
					jobSiteCondition: { users_id: JSON.stringify(selectedContacts) },
					project_id: projectId,
					project_name: project?.project_name,
					daily_log_created_at,
				},
				successMessage: 'Operators updated successfully',
				errorMessage: 'Failed to update operators',
			},
			operators: {
				url: `/project-management/equipments/update-used`,
				data: {
					project_id: projectId,
					id: equipmentUsedId,
					daily_log_id: dailyLogId,
					daily_log_created_at,
					operator_ids: JSON.stringify(selectedContacts),
				},
				successMessage: 'Operators updated successfully',
				errorMessage: 'Failed to update operators',
			},
		}[type as 'people_onsite' | 'operators'];
		if (apiData) {
			router.post(apiData.url, apiData.data, {
				onSuccess: () => {
					setOpen && setOpen(false);
					Toast.success(apiData.successMessage);
					const selectedPeople = people.filter(person => selectedContacts.includes(person.id));
					if (type === 'people_onsite' && dailyLogId) {
						setPeopleOnsite({ ...peopleOnsite, [dailyLogId]: selectedPeople });
					}
					if (type === 'operators' && equipmentUsedId) {
						setOperators({ ...operators, [equipmentUsedId]: selectedPeople });
					}
				},
				onError: error => {
					Toast.error(apiData.errorMessage);
				},
				onFinish: () => {
					setLoading(false);
				},
			});
		}
		const selectedPeople = people.filter(person => selectedContacts.includes(person.id));
		if (type === 'inspection') {
			setInspectionPeople({ people: selectedPeople });
			setLoading(false);
			setOpen && setOpen(false);
		}
		if (type === 'incident') {
			setIncidentPeople({ people: selectedPeople });
			setLoading(false);
			setOpen && setOpen(false);
		}
		if (type === 'work_log') {
			setWorkLogPeople({ people: selectedPeople });
			setLoading(false);
			setOpen && setOpen(false);
		}
		if (type === 'issues') {
			setLoading(false);
			console.log('selectedPeople', selectedPeople);
			setIssuesPeople({ people: selectedPeople });
			setOpen && setOpen(false);
		}
	};
	const filteredPeople = people.filter(person => {
		const searchQueryArray = searchQuery
			.toLowerCase()
			.split(' ')
			.filter(query => query !== '');
		return searchQueryArray.every(query => [person.email.toLowerCase()].some(column => column.includes(query)));
	});

	return (
		<>
			<ul
				role='list'
				className='shadow-xs m-4 divide-y divide-gray-100 overflow-hidden bg-white ring-1 ring-gray-900/5 sm:rounded-lg'
			>
				<div className='border-b border-gray-200 shadow-sm'>
					<div className='relative'>
						<Search className='absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
						<input
							id='text'
							name='text'
							type='text'
							placeholder='Search for employees..'
							aria-label='text'
							value={searchQuery}
							onChange={e => setSearchQuery(e.target.value)}
							className='w-full rounded-md border-none bg-white px-3 py-4 pl-12 text-sm text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0 md:w-64'
						/>
					</div>
				</div>
				{convertUserAlert.length > 0 && (
					<Alert variant='destructive' className='sticky top-0 z-10 mb-2 text-xs'>
						Can't notify some selected employee as they are not a user click convert to user or ignore.
					</Alert>
				)}
				{fetching ? (
					<div className='flex justify-center py-4'>
						<Loader2 className='animate-spin' /> {/* Show loader while fetching */}
					</div>
				) : filteredPeople.length > 0 ? (
					filteredPeople.map(person => (
						<li key={person.email} className='relative flex justify-between gap-x-6 px-4 py-2 sm:px-6'>
							<div className='flex min-w-0 gap-x-4'>
								<div className='min-w-0 flex-auto'>
									<div className='inline-flex items-center gap-x-2'>
										{person.name && (
											<p className='text-sm font-semibold text-gray-900'>{person.name}</p>
										)}

										{person.first_name && person.last_name && (
											<p className='text-sm font-semibold text-gray-900'>
												{person.first_name} {person.last_name}
											</p>
										)}
										{type !== 'inspection' &&
											type !== 'incident' &&
											selectedContacts.includes(person?.id) &&
											!person?.user_id && (
												<Link
													className='text-xs text-blue-500 underline'
													href={route('directory-employees-list')}
												>
													convert to user
												</Link>
											)}
									</div>
									{person.email && <p className='truncate text-xs text-gray-500'>{person.email}</p>}
								</div>
							</div>
							<div className='flex shrink-0 items-center gap-x-4'>
								<Checkbox
									checked={selectedContacts.includes(person?.id)}
									onCheckedChange={() => toggleSelect(person.id, person.user_id)}
								/>
							</div>
						</li>
					))
				) : (
					<p className='text-center text-sm'>No people found</p>
				)}
			</ul>
			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				{enableSave && (
					<Button variant='default' className='w-full capitalize' onClick={handleSubmit} disabled={loading}>
						{loading ? 'Saving...' : 'Save'}
					</Button>
				)}
			</div>
		</>
	);
}
