import React, { useEffect, useState } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { ClockIcon } from 'lucide-react';

interface TimePickerProps {
	onTimeChange: (time: string) => void;
	existingTime?: string;
}

const AppTimePickerOutline: React.FC<TimePickerProps> = ({ onTimeChange, existingTime }) => {
	const [hour, setHour] = useState<string>('12');
	const [minutes, setMinutes] = useState<string>('00');
	const [meridian, setMeridian] = useState<string>('AM');

	useEffect(() => {
		if (existingTime) {
			const [time, meridian] = existingTime.split(' ');
			const [hour, minutes] = time.split(':');
			setHour(hour);
			setMinutes(minutes);
			setMeridian(meridian);
		}
	}, [existingTime]);

	const handleTimeChange = (newHour: string, newMinutes: string, newMeridian: string) => {
		setHour(newHour);
		setMinutes(newMinutes);
		setMeridian(newMeridian);
		onTimeChange(`${newHour}:${newMinutes} ${newMeridian}`);
	};

	const setCurrentTime = () => {
		const now = new Date();
		let currentHour = now.getHours();
		let currentMeridian = currentHour >= 12 ? 'PM' : 'AM';
		currentHour = currentHour % 12 || 12; // Convert 24-hour to 12-hour format
		const currentMinutes = now.getMinutes().toString().padStart(2, '0');

		handleTimeChange(currentHour.toString(), currentMinutes, currentMeridian);
	};

	const handleChange = (hour: string, minutes: string, meridian: string) => {
		handleTimeChange(hour, minutes, meridian);
	};

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant='outline' className='flex w-full items-center'>
					{`${hour}:${minutes} ${meridian}`}
					<ClockIcon className='ml-2 h-4 w-4' />
				</Button>
			</PopoverTrigger>
			<PopoverContent className='w-auto rounded-lg border bg-white p-4 shadow-md'>
				<div className='flex gap-4'>
					<Select value={hour} onValueChange={value => handleChange(value, minutes, meridian)}>
						<SelectTrigger className='w-24'>
							<SelectValue placeholder='Hour' />
						</SelectTrigger>
						<SelectContent>
							{Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(h => (
								<SelectItem key={h} value={h}>
									{h}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					<Select value={minutes} onValueChange={value => handleChange(hour, value, meridian)}>
						<SelectTrigger className='w-24'>
							<SelectValue placeholder='Min' />
						</SelectTrigger>
						<SelectContent>
							{Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0')).map(m => (
								<SelectItem key={m} value={m}>
									{m}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					<Select value={meridian} onValueChange={value => handleChange(hour, minutes, value)}>
						<SelectTrigger className='w-20'>
							<SelectValue placeholder='AM/PM' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='AM'>AM</SelectItem>
							<SelectItem value='PM'>PM</SelectItem>
						</SelectContent>
					</Select>
				</div>

				<div className='mt-3 text-center'>
					<Button variant='outline' onClick={setCurrentTime} className='w-full'>
						Set Now
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
};

export default AppTimePickerOutline;
