import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import axios from 'axios';
import { ChevronDown, CircleX } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Activity {
	user_id: number;
	description: string;
	action: string;
	user: {
		id: number;
		name: string;
	};
}

export function RecentActivities() {
	const [activities, setActivities] = useState<Activity[]>([]);
	const [activityListLimit, setActivityListLimit] = useState({ start: 0, end: 4 });
	const [disabledSeeMore, setDisabledSeeMore] = useState<boolean>(true);
	const fetchActivities = async () => {
		try {
			const response = await axios.get(
				route('activity-analytics', { start: activityListLimit.start, end: activityListLimit.end })
			);
			const activitiesResponse = response.data.data;
			if (response.data.status === 'success' && activityListLimit.end === 4) {
				setActivities(activitiesResponse);
				return;
			}
			if (response.data.status === 'success' && activitiesResponse.length > 0 && activityListLimit.end > 4) {
				const existingData = [...activities, ...activitiesResponse];
				setActivities(existingData);
				return;
			}
			if (activitiesResponse.length === 0) {
				setDisabledSeeMore(false);
			} else {
				setDisabledSeeMore(true);
			}
		} catch (error) {
			console.log('error', error);
		}
	};

	useEffect(() => {
		fetchActivities();
	}, [activityListLimit]);
	return (
		<div className='space-y-8'>
			{activities.map((activity: Activity, index: number) => (
				<div key={index} className='flex items-center'>
					<Avatar className='h-9 w-9'>
						<AvatarFallback>{activity?.user?.name.charAt(0)}</AvatarFallback>
					</Avatar>
					<div className='ml-4 max-w-xs space-y-1 sm:max-w-sm'>
						<p className='text-sm font-medium leading-none'>{activity?.user?.name}</p>
						<p className='text-sm text-muted-foreground'>{activity?.description}</p>
					</div>
					<div className='ml-auto text-sm font-medium capitalize text-muted-foreground'>
						{activity?.action}
					</div>
				</div>
			))}
			<div className='flex min-w-0 justify-between gap-x-2'>
				<p
					onClick={() => {
						disabledSeeMore &&
							activityListLimit.end < 15 &&
							setActivityListLimit({
								start: activityListLimit.end,
								end: activityListLimit.end + 5,
							});
					}}
					className={`inline-flex ${!disabledSeeMore ? 'cursor-not-allowed' : 'cursor-pointer'} items-center text-sm font-semibold text-gray-900`}
				>
					See more <ChevronDown className='ml-2 h-4 w-4' />
				</p>
				{activityListLimit.end > 4 && (
					<p
						onClick={() => {
							setActivityListLimit({
								start: 0,
								end: 4,
							});
							setDisabledSeeMore(true);
						}}
						className='mx-4 cursor-pointer text-sm font-semibold text-gray-900'
					>
						<CircleX className='h-4 w-4' />
					</p>
				)}
			</div>
			{/* <div className='flex items-center'>
				<Avatar className='h-9 w-9'>
					<AvatarImage src='/avatars/02.png' alt='Avatar' />
					<AvatarFallback>SA</AvatarFallback>
				</Avatar>
				<div className='ml-4 space-y-1'>
					<p className='text-sm font-medium leading-none'>Sarah Anderson</p>
					<p className='text-sm text-muted-foreground'>Completed safety inspection at Tower Phase 2</p>
				</div>
				<div className='ml-auto font-medium'>Approved</div>
			</div>
			<div className='flex items-center'>
				<Avatar className='h-9 w-9'>
					<AvatarImage src='/avatars/03.png' alt='Avatar' />
					<AvatarFallback>MC</AvatarFallback>
				</Avatar>
				<div className='ml-4 space-y-1'>
					<p className='text-sm font-medium leading-none'>Mike Chen</p>
					<p className='text-sm text-muted-foreground'>Updated material delivery schedule</p>
				</div>
				<div className='ml-auto font-medium'>On Track</div>
			</div>
			<div className='flex items-center'>
				<Avatar className='h-9 w-9'>
					<AvatarImage src='/avatars/04.png' alt='Avatar' />
					<AvatarFallback>RP</AvatarFallback>
				</Avatar>
				<div className='ml-4 space-y-1'>
					<p className='text-sm font-medium leading-none'>Rachel Patel</p>
					<p className='text-sm text-muted-foreground'>Submitted Mall Renovation report</p>
				</div>
				<div className='ml-auto font-medium'>Pending</div>
			</div>
			<div className='flex items-center'>
				<Avatar className='h-9 w-9'>
					<AvatarImage src='/avatars/05.png' alt='Avatar' />
					<AvatarFallback>TW</AvatarFallback>
				</Avatar>
				<div className='ml-4 space-y-1'>
					<p className='text-sm font-medium leading-none'>Tom Wilson</p>
					<p className='text-sm text-muted-foreground'>Equipment maintenance completed</p>
				</div>
				<div className='ml-auto font-medium'>Done</div>
			</div> */}
		</div>
	);
}
