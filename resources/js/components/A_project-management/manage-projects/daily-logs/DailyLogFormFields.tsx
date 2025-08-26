import React, { useEffect, useState } from 'react';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, isBefore, isAfter, subDays } from 'date-fns';
import { CalendarIcon, ClockIcon } from 'lucide-react';
import { DailyLogFormData } from '@/interface/daily-log-form.interface';

interface DailyLogFormFieldsProps {
	formData: any;
	handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
	setFormData: React.Dispatch<React.SetStateAction<any>>;
	disableFields: { calendar: boolean };
}

export default function DailyLogFormFields({
	formData,
	handleChange,
	setFormData,
	disableFields,
}: DailyLogFormFieldsProps) {
	const [date, setDate] = useState<Date | undefined>(new Date());
	const [hour, setHour] = useState<string>('12');
	const [minutes, setMinutes] = useState<string>('00');
	const [meridian, setMeridian] = useState<string>('AM');

	const isDateDisabled = (date: Date): boolean => {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		const threeDaysAgo = subDays(today, 3);
		return isBefore(date, threeDaysAgo) || isAfter(date, today);
	};

	useEffect(() => {
		setFormData((prevData: DailyLogFormData) => ({
			...prevData,
			arrivalDate: date ? format(date, 'yyyy-MM-dd') : '',
			arrivalTime: `${hour}:${minutes} ${meridian}`,
		}));
	}, [date, hour, minutes, meridian, setFormData]);

	const setCurrentTime = () => {
		const now = new Date();
		let currentHour = now.getHours();
		const currentMinutes = now.getMinutes().toString().padStart(2, '0');

		const isPM = currentHour >= 12;
		const formattedHour = (currentHour % 12 || 12).toString();
		const formattedMeridian = isPM ? 'PM' : 'AM';

		setHour(formattedHour);
		setMinutes(currentMinutes);
		setMeridian(formattedMeridian);
	};

	return (
		<div className='mx-4 rounded-lg bg-white shadow'>
			<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
				{/* Project ID (Read-only) */}
				<div className='col-span-2'>
					<Label className='ml-1' htmlFor='projectId'>
						Project Name
					</Label>
					<input
						className='mt-2 w-full cursor-not-allowed rounded-lg border bg-gray-100 px-3 py-2'
						disabled
						value={formData?.projectName}
						type='text'
						id='projectName'
						placeholder={formData?.projectName}
					/>
				</div>

				{/* Arrival Date */}
				<div className='col-span-1'>
					<Label className='ml-1'>Arrival Date</Label>
					<Popover>
						<PopoverTrigger asChild>
							<Button variant='outline' className='mt-2 w-full justify-start'>
								<CalendarIcon className='mr-2 h-4 w-4' />
								{date ? format(date, 'PPP') : 'Pick a date'}
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-auto p-0'>
							<Calendar disabled={isDateDisabled} mode='single' selected={date} onSelect={setDate} />
						</PopoverContent>
					</Popover>
				</div>

				{/* Arrival Time */}
				<div className='relative col-span-1'>
					<Label className='ml-1'>Arrival Time</Label>
					<Popover>
						<PopoverTrigger asChild>
							<Button variant='outline' className='mt-2 w-full justify-start'>
								<ClockIcon className='mr-2 h-4 w-4' />
								{`${hour}:${minutes} ${meridian}`}
							</Button>
						</PopoverTrigger>
						<PopoverContent className='w-auto rounded-lg border bg-white p-4 shadow-md'>
							<div className='flex gap-4'>
								<Select value={hour} onValueChange={setHour}>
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

								<Select value={minutes} onValueChange={setMinutes}>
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

								<Select value={meridian} onValueChange={setMeridian}>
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
				</div>
			</div>
		</div>
	);
}
