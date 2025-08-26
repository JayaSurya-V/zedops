import React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface PermissionOption {
	id: string;
	title: string;
}

interface PermissionMethod {
	section: string;
	parent: string | null;
}

interface PermissionSettingsProps {
	permissionMethods: PermissionMethod[];
	permissionsOptions: PermissionOption[];
	formData: {
		roleName: string;
		roleStatus: string;
		roleDescription: string;
		selectedPermissions: Record<string, string>;
	};
	setFormData: React.Dispatch<
		React.SetStateAction<{
			roleName: string;
			roleStatus: string;
			roleDescription: string;
			selectedPermissions: Record<string, string>;
		}>
	>;
}

const PermissionSettings: React.FC<PermissionSettingsProps> = ({
	permissionMethods,
	permissionsOptions,
	formData,
	setFormData,
}) => {
	const getOrderedPermissions = (methods: PermissionMethod[]) => {
		const parentChildMap: Record<string, PermissionMethod[]> = {};
		const orderedSections: PermissionMethod[] = [];

		methods.forEach(method => {
			if (method.parent) {
				if (!parentChildMap[method.parent]) {
					parentChildMap[method.parent] = [];
				}
				parentChildMap[method.parent].push(method);
			} else {
				orderedSections.push(method);
			}
		});

		const finalOrderedList: PermissionMethod[] = [];

		orderedSections.forEach(parent => {
			finalOrderedList.push(parent);
			if (parentChildMap[parent.section]) {
				finalOrderedList.push(...parentChildMap[parent.section]);
			}
		});

		return finalOrderedList;
	};

	const sortedPermissionMethods = getOrderedPermissions(permissionMethods);

	const handleParentChange = (section: string, value: string) => {
		const updatedPermissions = { ...formData.selectedPermissions, [section]: value };

		permissionMethods.forEach(child => {
			const parent = child.parent?.toLocaleLowerCase();
			const childSection = child.section.toLocaleLowerCase();
			if (parent === section) {
				if (value === `${parent}.read-only`) {
					updatedPermissions[childSection] = `${parent}.${childSection}.read-only`;
				} else if (value === `${parent}.none`) {
					updatedPermissions[childSection] = `${parent}.${childSection}.none`;
				} else if (value === `${parent}.all-data`) {
					updatedPermissions[childSection] = `${parent}.${childSection}.all-data`;
				} else if (value === `${parent}.own-data`) {
					updatedPermissions[childSection] = `${parent}.${childSection}.own-data`;
				}
			}
		});

		setFormData(prev => ({ ...prev, selectedPermissions: updatedPermissions }));
	};

	const handleChildChange = (section: string, value: string) => {
		setFormData(prev => ({
			...prev,
			selectedPermissions: { ...prev.selectedPermissions, [section]: value },
		}));
	};

	const isDisabled = (section: string, option: string): boolean => {
		const parentSection = permissionMethods.find(item => item.section === section)?.parent;
		if (!parentSection) return false;

		const parentSelected = formData.selectedPermissions[parentSection];

		if (parentSelected === `${parentSection}.read-only`) {
			return option === 'own-data' || option === 'all-data';
		} else if (parentSelected === `${parentSection}.none`) {
			return option !== 'none';
		} else if (parentSelected === `${parentSection}.own-data`) {
			return option === 'all-data';
		}
		return false;
	};

	return (
		<>
			{sortedPermissionMethods.map((section, sectionIndex) => {
				const isChild = section.parent !== null;
				const sectionName = section.section.toLowerCase();

				// Determine the current value for the radio group
				const currentValue = isChild
					? formData.selectedPermissions[sectionName]
					: formData.selectedPermissions[sectionName];

				return (
					<div
						key={sectionIndex}
						className={`grid grid-cols-3 gap-x-6 gap-y-8 ${isChild ? 'pl-16' : ''} rounded-lg border-t px-8 py-6`}
					>
						<div className=''>
							<div className={`text-sm font-semibold text-gray-900 ${isChild ? '' : ''}`}>
								<span className='capitalize'>{section?.section && section?.section?.replace(/_/g, ' ')}</span>
							</div>
							<div className='mt-3'>
								<RadioGroup
									className='flex items-center space-x-6'
									value={currentValue}
									onValueChange={value => {
										if (isChild) {
											handleChildChange(sectionName, value);
										} else {
											handleParentChange(sectionName, value);
										}
									}}
								>
									{permissionsOptions.map(method => {
										const disabled = isChild && isDisabled(section.section, method.id);
										const radioValue = isChild
											? `${section.parent}.${sectionName}.${method.id}`
											: `${sectionName}.${method.id}`;

										return (
											<div key={method.id} className='flex items-center space-x-2'>
												<RadioGroupItem
													value={radioValue}
													id={`${sectionIndex}-${method.id}`}
													disabled={disabled}
													className={disabled ? 'cursor-not-allowed opacity-50' : ''}
												/>
												<Label
													htmlFor={`${sectionIndex}-${method.id}`}
													className={`whitespace-nowrap text-sm text-gray-900 ${disabled ? 'opacity-50' : ''}`}
												>
													{method.title}
												</Label>
											</div>
										);
									})}
								</RadioGroup>
							</div>
						</div>
					</div>
				);
			})}
		</>
	);
};

export default PermissionSettings;
