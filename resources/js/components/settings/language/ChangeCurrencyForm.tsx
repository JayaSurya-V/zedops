import React, { useEffect, useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Toast } from '@/utils/toast';
import { router, usePage } from '@inertiajs/react';
import { z } from 'zod';
import axios from 'axios';

const currencySchema = z.object({
	id: z.number().min(1, 'Currency is required'),
});

type CurrencyData = z.infer<typeof currencySchema>;

type ValidationErrors = Partial<Record<keyof CurrencyData, string>>;
interface Currency {
	id: number | null;
	code: string;
	name: string;
	flag: string;
	symbol: string;
}
export default function ChangeCurrencyForm({
	/*setRefresh,
											  onSuccess,*/
	setOpen,
}: {
	/*setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
	onSuccess?: () => void;*/
	setOpen: (open: boolean) => void;
}) {
	const { project } = usePage().props as unknown as { project: { id: number; currency_id: number } };
	const [formData, setFormData] = useState<{ id: number | null; project_id: number }>({
		id: project?.currency_id,
		project_id: project?.id,
	});
	const [errors, setErrors] = useState<ValidationErrors>({});
	const [enabled, setEnabled] = useState({
		isLoading: false,
		isDisabled: false,
	});
	const [currencies, setCurrencies] = useState<Currency[]>([]);

	const validateForm = (): boolean => {
		try {
			currencySchema.parse(formData);
			setErrors({});
			return true;
		} catch (error) {
			if (error instanceof z.ZodError) {
				const validationErrors: ValidationErrors = {};
				error.errors.forEach(err => {
					if (err.path[0]) {
						validationErrors[err.path[0] as keyof CurrencyData] = err.message;
					}
				});
				setErrors(validationErrors);
			}
			return false;
		}
	};

	const handleSubmit = async () => {
		if (!validateForm()) {
			Toast.error('Please fill all required fields correctly');
			return;
		}
		router.post(
			route('add-currency'),
			{
				...formData,
			},
			{
				onBefore: () => {
					setEnabled({
						isLoading: true,
						isDisabled: true,
					});
				},
				onSuccess: () => {
					Toast.success('Currency added successfully');
					setOpen(false);
				},
				onError: () => {
					Toast.error('Failed to add issue');
				},
				onFinish: () => {
					setEnabled({
						isLoading: false,
						isDisabled: false,
					});
				},
			}
		);
	};

	const getAllCurrencies = async () => {
		try {
			const response = await axios.get(`/currency/all?project_id=${project?.id}`);
			if (response.data && response.data.currency) {
				setCurrencies(response.data.currency);
			}
		} catch (error) {
			Toast.error('Failed to fetch currencies');
			return [];
		}
	};

	useEffect(() => {
		getAllCurrencies();
	}, []);

	return (
		<>
			<div className='mx-4 mt-4 rounded-lg bg-white shadow'>
				<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
					<div className='col-span-full'>
						<Label className='ml-1'>Select Currency</Label>
						<Select
							value={formData?.id?.toString()}
							onValueChange={value => {
								setFormData({
									id: Number(value),
									project_id: project?.id,
								});
								setEnabled(prev => ({
									...prev,
									isDisabled: true,
								}));
							}}
						>
							<SelectTrigger
								className={`mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-900 ${errors.id ? 'border-red-500' : ''}`}
							>
								<SelectValue placeholder='Select Currency' />
							</SelectTrigger>
							<SelectContent>
								{currencies?.map(currency => (
									<SelectItem key={currency?.id} value={currency?.id?.toString() || ''}>
										{currency?.flag} &nbsp; {currency?.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{errors.id && <p className='mt-1 text-sm text-red-500'>{errors.id}</p>}
					</div>
				</div>
			</div>

			<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
				<Button variant='default' className='w-full capitalize' onClick={handleSubmit} disabled={!enabled?.isDisabled}>
					{enabled?.isLoading ? 'Saving...' : 'Save'}
				</Button>
			</div>
		</>
	);
}
