import React, { useEffect, useMemo, useState } from 'react';
import { AppInputField } from '@/components/A_shared/AppInputField';
import DynamicFormFields from './DynamicFormFields';
import axios from 'axios';
import { Loader } from '@/components/A_shared/loader';
import { contractorVendorSchema } from '@/validationSchema/Directory';
import { z } from 'zod';
import { Check, ChevronsUpDown, XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { MainCategory } from '@/interface/material-categories.interface';
import { Badge } from '@/components/ui/badge';

interface ContractorVendorFormFieldsProps {
	formData: any;
	handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement> | any) => void;
	currentPath: string;
	setIsFormValid?: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}

export default function ContractorVendorFormFields({
													   formData,
													   handleChange,
													   currentPath,
													   setIsFormValid,
												   }: ContractorVendorFormFieldsProps) {
	const [formFields, setFormFields] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [mainCategory, setMainCategory] = useState<MainCategory[]>([]);

	const [selectedValues, setSelectedValues] = useState<string[]>(
		formData?.entity_material_categories?.map(
			(cat: { material_category_id: number }) => cat.material_category_id.toString()
		) || []
	);

	const [openCategory, setOpenCategory] = useState(false);

	const getDynamicData = async (path: string) => {
		setIsLoading(true);
		try {
			const res = await axios.get(`/dynamic-forms/${path}_form`);
			if (path === 'contractors' || path === 'vendors') {
				setFormFields(res.data.form_fields ? JSON.parse(res.data.form_fields) : []);
			}
		} catch (error) {
			console.error('Failed to fetch dynamic form data:', error);
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		getDynamicData(currentPath);
	}, [currentPath]);

	useEffect(() => {
		const fetchMainCategory = async () => {
			const { data } = await axios.get(route('material-categories'));
			if (data?.data) setMainCategory(data.data);
		};
		fetchMainCategory();
	}, []);

	const validateForm = () => {
		try {
			contractorVendorSchema.parse(formData);
			setIsFormValid && setIsFormValid(prev => ({ ...prev, [currentPath]: true }));
			return true;
		} catch (error) {
			if (error instanceof z.ZodError) {
				setIsFormValid && setIsFormValid(prev => ({ ...prev, [currentPath]: false }));
			}
			return false;
		}
	};

	const validateField = (name: string, value: string | number) => {
		try {
			const fieldSchema =
				contractorVendorSchema.shape[name as keyof typeof contractorVendorSchema.shape];
			if (fieldSchema) {
				fieldSchema.parse(value);
				setErrors(prev => ({ ...prev, [name]: '' }));
				validateForm();
			}
		} catch (error) {
			if (error instanceof z.ZodError) {
				setErrors(prev => ({ ...prev, [name]: error.errors[0].message }));
				setIsFormValid && setIsFormValid(prev => ({ ...prev, [currentPath]: false }));
			}
		}
	};

	const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		handleChange(e);
		validateField(name, value);
	};

	const selectedNames = useMemo(
		() =>
			mainCategory
				.filter(c => selectedValues.includes(c.id.toString()))
				.map(c => c.name),
		[mainCategory, selectedValues]
	);

	const triggerLabel = useMemo(() => {
		if (selectedNames.length === 0) return 'Select main category...';
		if (selectedNames.length === 1) return selectedNames[0];
		return `${selectedNames[0]} + ${selectedNames.length - 1} more`;
	}, [selectedNames]);

	const toggleCategory = (idStr: string) => {
		setSelectedValues(prev => {
			const exists = prev.includes(idStr);
			const updated = exists ? prev.filter(v => v !== idStr) : [...prev, idStr];
			handleChange({
				target: {
					name: 'material_category',
					value: updated,
				},
			});

			return updated;
		});
	};

	const removeCategory = (idStr: string) => {
		setSelectedValues(prev => {
			const updated = prev.filter(v => v !== idStr);
			handleChange({
				target: { name: 'material_category', value: updated },
			});
			return updated;
		});
	};

	return isLoading ? (
		<div className="mx-4">
			<Loader />
		</div>
	) : (
		<div className="mx-4 rounded-lg border border-gray-200 bg-white shadow">
			<div className="grid grid-cols-2 gap-x-4 gap-y-6 p-6">
				<div className="col-span-2">
					<AppInputField
						id="name"
						label="Company Name"
						value={formData.name}
						onChange={handleFieldChange}
						error={errors.name}
						required
					/>
				</div>

				<div>
					<AppInputField
						id="email"
						label="Email"
						value={formData.email}
						onChange={handleFieldChange}
						error={errors.email}
						required
					/>
				</div>

				<div>
					<AppInputField
						id="phone"
						label="Phone"
						value={formData.phone}
						onChange={handleFieldChange}
						error={errors.phone}
						tooltip="Enter a valid phone number starting with +, followed by country code. You may include spaces or dashes."
						required
					/>
				</div>

				<div className="col-span-2">
					<AppInputField
						id="address"
						label="Address"
						value={formData.address}
						onChange={handleFieldChange}
						error={errors.address}
					/>
				</div>

				<div>
					<AppInputField
						id="industry_type"
						label="Industry"
						value={formData.industry_type}
						onChange={handleFieldChange}
						error={errors.industry_type}
					/>
				</div>

				<div>
					<AppInputField
						id="website"
						label="Website"
						value={formData.website}
						onChange={handleFieldChange}
						error={errors.website}
					/>
				</div>

				{currentPath === 'vendors' && (
					<div className="col-span-2">
						<label className="inline-flex gap-1 text-xs font-medium text-gray-800">
							Select Main Category
						</label>

						<div className="mt-2">
							<Popover open={openCategory} onOpenChange={setOpenCategory}>
								<PopoverTrigger asChild>
									<Button
										variant="outline"
										role="combobox"
										aria-expanded={openCategory}
										className="flex w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-left text-sm"
									>
										{triggerLabel}
										<ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
									</Button>
								</PopoverTrigger>

								<PopoverContent className="w-[--radix-popover-trigger-width] p-0">
									<Command>
										<CommandInput placeholder="Search main category..." className="h-9" />
										<CommandList className="max-h-72 overflow-auto">
											<CommandEmpty>No main category found.</CommandEmpty>
											<CommandGroup>
												{mainCategory.map(cat => (
													<CommandItem
														key={cat.id}
														value={cat.name}
														keywords={[cat.id.toString(), cat.name]}
														onSelect={() => {
															toggleCategory(cat.id.toString());
														}}
														className="flex w-full items-center justify-between px-4 py-2 text-sm"
													>
														<span className="block max-w-[90%] truncate">{cat.name}</span>
														<Check
															className={cn(
																'ml-2 h-4 w-4',
																selectedValues.includes(cat.id.toString()) ? 'opacity-100' : 'opacity-0'
															)}
														/>
													</CommandItem>
												))}
											</CommandGroup>
										</CommandList>
									</Command>
								</PopoverContent>
							</Popover>
						</div>

						{selectedValues.length > 0 && (
							<div className="mt-3 flex flex-wrap items-center gap-2">
								{mainCategory
									.filter(c => selectedValues.includes(c.id.toString()))
									.map(cat => (
										<Badge
											key={cat.id}
											variant="secondary"
											className="flex items-center gap-1"
											title={cat.name}
										>
											<span className="max-w-[200px] truncate">{cat.name}</span>
											<div
												aria-label={`Remove ${cat.name}`}
												className="ml-1 inline-flex"
												onClick={() => removeCategory(cat.id.toString())}
											>
												<XIcon className="h-3.5 w-3.5" />
											</div>
										</Badge>
									))}

								<Button
									size={'sm'}
									variant="outline"
									disabled={selectedValues.length === 0}
									className="h-6 px-3 text-xs"
									onClick={() => {
										setSelectedValues([]);
										handleChange({ target: { name: 'material_category', value: [] } });
									}}
								>
									Clear all
								</Button>
							</div>
						)}
					</div>
				)}

				<div className="col-span-2">
					<DynamicFormFields
						formFields={formData?.id ? JSON.parse(formData?.dynamic_values || '[]') : formFields}
						formData={formData}
						handleChange={handleChange}
					/>
				</div>
			</div>
		</div>
	);
}
