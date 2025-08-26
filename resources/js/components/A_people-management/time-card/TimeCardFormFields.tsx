import React, { useEffect, useState } from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui';
import axios from 'axios';
import AppTimePicker from '@/components/A_shared/AppTimePicker';
import { Toast } from '@/utils/toast';

interface Project {
	id: number;
	project_id: string;
	project_name: string;
}

interface TimeCardFormFieldsProps {
	formData: any;
	handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
	setFormData: React.Dispatch<React.SetStateAction<any>>;
	disabled?: { [key: string]: boolean };
	auth: { user: { permissions: string[] } };
}

const COST_CODE = [
	{ id: 1, value: 'Aggregate' },
	{ id: 2, value: 'Anchor Bolts' },
	{ id: 3, value: 'Cutting & Drilling' },
	{ id: 4, value: 'Drywall' },
	{ id: 5, value: 'Floor Mats' },
];

export default function TimeCardFormFields({
	formData,
	handleChange,
	setFormData,
	disabled,
	auth,
}: TimeCardFormFieldsProps) {
	// If user has no time card permissions, return null
	if (auth.user.permissions.includes('time_cards.none')) {
		return null;
	}

	// Check if user has read-only permissions
	const isReadOnly = auth.user.permissions.includes('time_cards.read-only');

	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [isUpdating, setIsUpdating] = useState(false);

	useEffect(() => {
		const now = new Date();
		let currentHour = now.getHours();
		let currentMeridian = currentHour >= 12 ? 'PM' : 'AM';
		currentHour = currentHour % 12 || 12;
		const currentMinutes = now.getMinutes().toString().padStart(2, '0');
		const currentTime = `${currentHour}:${currentMinutes} ${currentMeridian}`;
		setFormData((prevData: any) => ({ ...prevData, check_in: currentTime }));
		const fetchProjects = async () => {
			setIsLoading(true);
			try {
				const response = await axios.get('/projects/all?limit=0-10');

				if (response.data && response.data.status && response.data.data) {
					setProjects(response.data.data);
				}
			} catch (err) {
				Toast.error('Failed to fetch projects. Please try again.');
				console.error('Error fetching projects:', err);
			} finally {
				setIsLoading(false);
			}
		};

		fetchProjects();
	}, []);

	const handleTimeChange = (value: string, type: string, subType: 'hour' | 'minutes' | 'meridian') => {
		setIsUpdating(true);
		setFormData((prevData: any) => {
			const prevTimeParts = prevData[type]?.split(/[: ]/) || ['00', '00', 'AM'];
			const updatedTime = {
				hour: subType === 'hour' ? value : prevTimeParts[0],
				minutes: subType === 'minutes' ? value : prevTimeParts[1],
				meridian: subType === 'meridian' ? value : prevTimeParts[2],
			};

			return {
				...prevData,
				[type]: `${updatedTime.hour}:${updatedTime.minutes} ${updatedTime.meridian}`,
			};
		});
		setIsUpdating(false);
	};

	return (
		<div className='mx-4 rounded-lg bg-white shadow'>
			<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
				{/* Project ID */}
				<div className='col-span-2'>
					<Label className='ml-1' htmlFor='projectId'>
						Project Name
					</Label>
					<Select
						disabled={disabled?.project_id || isReadOnly || isLoading}
						value={formData?.project_id?.toString()}
						onValueChange={value => setFormData({ ...formData, project_id: value })}
					>
						<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
							<SelectValue placeholder={isLoading ? 'Loading projects...' : 'Select project'}>
								{isLoading ? (
									<div className='flex items-center'>Loading projects...</div>
								) : (
									projects.find((p: any) => p.id.toString() === formData?.project_id)?.project_name
								)}
							</SelectValue>
						</SelectTrigger>
						<SelectContent>
							{isLoading ? (
								<div className='flex items-center justify-center py-2'>Loading projects...</div>
							) : (
								projects.map((project: any) => (
									<SelectItem key={project.id} value={project.id.toString()}>
										{project.project_id} - {project.project_name}
									</SelectItem>
								))
							)}
						</SelectContent>
					</Select>
				</div>

				<div className='relative col-span-1'>
					<Label className='ml-1'>Clock In Time</Label>
					<div className='mt-2'>
						<AppTimePicker
							disable={disabled?.check_in || isReadOnly || isUpdating}
							value={formData.check_in}
							onTimeChange={handleTimeChange}
							type='check_in'
							setFormTime={setFormData}
							showSubmitButton={!isReadOnly}
						/>
					</div>
				</div>

				<div className='relative col-span-1'>
					<Label className='ml-1'>Cost Code</Label>
					<Select
						disabled={disabled?.cost_code || isReadOnly || isUpdating}
						value={formData?.cost_code}
						onValueChange={value => {
							setIsUpdating(true);
							setFormData({ ...formData, cost_code: value });
							setIsUpdating(false);
						}}
					>
						<SelectTrigger className='mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900'>
							<SelectValue placeholder='Select project status'>
								{isUpdating ? <div className='flex items-center'>Updating...</div> : formData?.cost_code}
							</SelectValue>
						</SelectTrigger>
						<SelectContent>
							{COST_CODE.map((code: any) => (
								<SelectItem key={code.id} value={code.value}>
									{code.value}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			</div>
		</div>
	);
}
