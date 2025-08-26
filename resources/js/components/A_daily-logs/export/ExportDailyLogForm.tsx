import React, { useEffect, useState } from 'react';
import { Label } from '@/components/ui/label';
import { Check, ChevronsUpDown, Plus } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';

type CategoryOption = {
	value: string;
	label: string;
};

type Props = {
	errors: { category?: string };
};

const ALL_CATEGORIES = [
	{ value: 'general-details', label: 'General Details' },
	{ value: 'work-logs', label: 'Work Logs' },
	{ value: 'people', label: 'People' },
	{ value: 'materials', label: 'Materials' },
	{ value: 'equipments', label: 'Equipments' },
	{ value: 'inspection-observations', label: 'Inspection & Observation' },
	{ value: 'incidents', label: 'Incidents' },
	{ value: 'issues-concerns', label: 'Issues & Concerns' },
	{ value: 'survey', label: 'Survey' },
];

export default function ExportDailyLogForm({
	setOpenDrawer,
	projectId,
	dailyLogId,
}: {
	setOpenDrawer: (open: boolean) => void;
	projectId: number;
	dailyLogId: number | string | undefined;
}) {
	const [open, setOpen] = React.useState(false);
	const [value, setValue] = React.useState('');
	const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

	const [formData, setFormData] = useState<any>({
		category: '',
	});
	const [errors, setErrors] = useState<any>({});
	const [isLoading, setIsLoading] = useState(false);

	const validateForm = (): boolean => {
		return true;
	};

	const toggleCategory = (categoryValue: string) => {
		setSelectedCategories(prev =>
			prev.includes(categoryValue) ? prev.filter(v => v !== categoryValue) : [...prev, categoryValue]
		);
	};

	const handleSubmit = async () => {
		// router.post(
		// 	route('reports.generate', {
		// 		project_id: projectId,
		// 		daily_log_id: dailyLogId,
		// 	}),
		// 	{
		// 		category: selectedCategories,
		// 	},
		// 	{
		// 		onBefore: () => {
		// 			setIsLoading(true);
		// 		},
		// 		onSuccess: response => {
		// 			Toast.success('Report generated successfully');
		// 		},
		// 		onError: () => {
		// 			Toast.error('Failed to generate report');
		// 		},
		// 		onFinish: () => {
		// 			setIsLoading(false);
		// 		},
		// 	}
		// );
		window.open(
			route('reports.generate', {
				project_id: projectId,
				daily_log_id: dailyLogId,
				category: selectedCategories, // Pass as query if needed
			}),
			'_blank'
		);
	};

	return (
		<>
			<div className='mx-4 mt-4 rounded-lg bg-white shadow'>
				<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
					<div className='col-span-full'>
						<Label className='ml-1'>Select Categories</Label>
						<br />
						<div className='mt-2'>
							<Popover open={open} onOpenChange={setOpen}>
								<PopoverTrigger asChild>
									<Button variant='outline' role='combobox' aria-expanded={open} className='w-full justify-between'>
										{/*{selectedCategories.length > 0
											? ALL_CATEGORIES.filter(f => selectedCategories.includes(f.value))
													.map(f => f.label)
													.join(', ')
											: 'Select categories...'}*/}
										Select categories...
										<ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
									</Button>
								</PopoverTrigger>
								<PopoverContent className='max-h-64 w-full p-0'>
									<Command>
										<CommandInput placeholder='Search category...' />
										<CommandList>
											<CommandEmpty>No category found.</CommandEmpty>
											<CommandGroup>
												{ALL_CATEGORIES.map((framework: CategoryOption) => (
													<CommandItem
														key={framework.value}
														value={framework.value}
														onSelect={() => toggleCategory(framework.value)}
													>
														<Check
															className={cn(
																'mr-2 h-4 w-4',
																selectedCategories.includes(framework.value) ? 'opacity-100' : 'opacity-0'
															)}
														/>
														{framework.label}
													</CommandItem>
												))}
											</CommandGroup>
										</CommandList>
									</Command>
								</PopoverContent>
							</Popover>
						</div>
						{errors.category && <p className='mt-1 text-sm text-red-500'>{errors.category}</p>}
					</div>
				</div>

				<div className='flex flex-wrap gap-2 px-6 pb-3 capitalize'>
					{selectedCategories.map((category, index) => (
						<div
							key={index}
							className='flex items-center gap-3 rounded-full bg-primary px-2.5 py-0.5 text-sm font-semibold text-white'
						>
							<span>{category}</span>
							<div
								onClick={() => setSelectedCategories(selectedCategories.filter((_, i) => i !== index))}
								className='cursor-pointer text-white focus:outline-none'
								aria-label={`Remove ${category}`}
							>
								✕
							</div>
						</div>
					))}
				</div>

				{selectedCategories.length > 0 && (
					<div className='px-3 pb-6'>
						<Button variant={'link'} onClick={() => setSelectedCategories([])}>
							Clear All
						</Button>
					</div>
				)}
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button variant='default' className='w-full capitalize' onClick={handleSubmit} disabled={isLoading}>
					{isLoading ? 'Generating...' : 'Generate'}
				</Button>
			</div>
		</>
	);
}
