import React, { useState, useEffect } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { ClockIcon } from 'lucide-react';
import AppButtonSolid from './AppSolidButton';

interface TimePickerProps {
	disable?: boolean;
	value?: string;
	onTimeChange: (value: string, type: string, subType: 'hour' | 'minutes' | 'meridian') => void;
	onSubmit?: (data: unknown) => void;
	type: string;
	setFormTime?: React.Dispatch<React.SetStateAction<any>>;
	showSubmitButton?: boolean;
	currentTime?: (time: string) => void;
	setEnableSaveAll?: (value: boolean) => void;
}

const AppTimePicker: React.FC<TimePickerProps> = ({
	disable,
	value = '12:00 AM',
	onTimeChange,
	onSubmit,
	type,
	setFormTime,
	showSubmitButton = false,
	currentTime,
	setEnableSaveAll,
}) => {
	const getTimeParts = (time: string) => {
		const parts = time.split(/[: ]/);
		return {
			hour: parts[0] || '12',
			minutes: parts[1] || '00',
			meridian: parts[2] || 'AM',
		};
	};

	const { hour, minutes, meridian } = getTimeParts(value);

	const setCurrentTime = () => {
		const now = new Date();
		let currentHour = now.getHours();
		let currentMeridian = currentHour >= 12 ? 'PM' : 'AM';
		currentHour = currentHour % 12 || 12;
		const currentMinutes = now.getMinutes().toString().padStart(2, '0');
		if (setFormTime) {
			setFormTime((prev: any) => ({
				...prev,
				[type]: `${currentHour}:${currentMinutes} ${currentMeridian}`,
			}));
			setEnableSaveAll?.(true);
		}
		if (currentTime) {
			currentTime(`${currentHour}:${currentMinutes} ${currentMeridian}`);
		}
	};

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button
					variant='link'
					className='my-auto h-0 rounded-md border-none px-3 text-sm/6 text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-0'
				>
					{value}
					<ClockIcon className='ml-2 h-4 w-4' />
				</Button>
			</PopoverTrigger>
			<PopoverContent className='w-auto rounded-lg border bg-white p-4 shadow-md'>
				<div className='flex gap-4'>
					<Select disabled={disable} value={hour} onValueChange={newHour => onTimeChange(newHour, type, 'hour')}>
						<SelectTrigger className='w-24'>
							<SelectValue placeholder='Hour' />
						</SelectTrigger>
						<SelectContent>
							{Array.from({ length: 12 }, (_, i) => (i + 1).toString()).map(h => (
								<SelectItem key={h} value={h}>
									{h}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					<Select
						disabled={disable}
						value={minutes}
						onValueChange={newMinutes => onTimeChange(newMinutes, type, 'minutes')}
					>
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

					<Select
						disabled={disable}
						value={meridian}
						onValueChange={newMeridian => onTimeChange(newMeridian, type, 'meridian')}
					>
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
					<Button disabled={disable} variant='outline' onClick={setCurrentTime} className='w-full'>
						Set Now
					</Button>
				</div>

				{showSubmitButton && onSubmit && (
					<div className='justify-self-end p-2'>
						<AppButtonSolid onClick={() => onSubmit({ type, value })}>Ok</AppButtonSolid>
					</div>
				)}
			</PopoverContent>
		</Popover>
	);
};

export default AppTimePicker;
