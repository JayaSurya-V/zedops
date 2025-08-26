import _app from '@/pages/_app';
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { router, usePage } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { getInitials } from '@/utils/helper';

interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

interface PageProps {
	auth: Auth;
	employeeData: any;
}

export default function ProfileSettings() {
	const { auth, employeeData } = usePage().props as unknown as PageProps;
	const [userData, setUserData] = useState({
		id: employeeData?.id,
		name: auth?.user?.name,
		email: auth?.user?.email,
		phone: employeeData?.phone ?? '',
		employment_type: employeeData?.employment_type ?? '',
		classification: employeeData?.classification ?? '',
		job_title: employeeData?.job_title ?? '',
		emp_id: employeeData?.emp_id ?? '',
		emergency_contact_name: employeeData?.emergency_contact_name ?? '',
		emergency_contact_relationship: employeeData?.emergency_contact_relationship ?? '',
		emergency_contact_phone: employeeData?.emergency_contact_phone ?? '',
		company_id: employeeData?.company?.id ?? '',
		company_name: employeeData?.company?.name ?? '',
		company_email: employeeData?.company?.email ?? '',
		company_phone: employeeData?.company?.phone ?? '',
		company_address: employeeData?.company?.address ?? '',
	});
	const [image, setImage] = useState<string | null>();
	const [loading, setLoading] = useState(false);

	const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (file) {
			const imageUrl = URL.createObjectURL(file);
			setImage(imageUrl);
		}
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setUserData({ ...userData, [name]: value });
	};

	const handleSave = async () => {
		setLoading(true);

		router.put(`/settings/employee/${userData.id}`, userData, {
			onSuccess: page => {
				if (page.props.employee) {
					setUserData({ ...userData, ...page.props.employee });
				}
				Toast.success('Profile updated successfully!');
			},
			onError: error => {
				console.log(error);
				Toast.error(Object.values(error)[0] || 'Failed to update profile. Please try again.');
			},
			onFinish: () => {
				setLoading(false);
			},
		});
	};

	return (
		<div className='px-8'>
			<div className='mx-auto mt-2 max-w-3xl pb-12'>
				<div className='mb-6 ml-1'>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem>
								<BreadcrumbLink href='/settings'>Settings</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<span className='font-medium text-gray-800'>Profile Settings</span>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</div>

				<Card className='rounded-xl bg-white p-8'>
					<CardHeader className='text-center'>
						<CardTitle className='text-2xl font-semibold'>Profile Settings</CardTitle>
						<p className='text-gray-500'>Manage your personal information.</p>
					</CardHeader>

					<CardContent>
						{/* Profile Image Upload - Aligned Left */}
						<div className='mb-6 flex justify-center'>
							<div className='relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-gray-300 bg-gray-100'>
								{image ? (
									<img src={image} alt='Profile' className='h-full w-full object-cover' />
								) : (
									<span className='text-2xl font-bold text-gray-400'>
										{getInitials(userData.name)}
									</span>
								)}
							</div>
						</div>
						{/* <p className='flex justify-center text-xs text-gray-500'>Image must be 256×256 - Max 2MB</p> */}
						{/* <div className='mt-3 flex justify-center space-x-2'>
							<input
								type='file'
								id='file-upload'
								accept='image/*'
								className='hidden'
								onChange={handleImageUpload}
							/>
							<Button size='sm' onClick={() => document.getElementById('file-upload')?.click()}>
								Upload Image
							</Button>
							<Button size='sm' variant='destructive' onClick={() => setImage(null)}>
								Delete Image
							</Button>
						</div> */}

						{/* Profile Form Fields - No permission checks here */}
						<div className='mt-6 grid grid-cols-1 gap-6 md:grid-cols-2'>
							<div>
								<Label htmlFor='name'>User Name</Label>
								<Input
									id='name'
									name='name'
									value={userData.name}
									onChange={handleChange}
									placeholder='Enter username'
									disabled
								/>
							</div>
							<div>
								<Label htmlFor='email'>Email</Label>
								<Input
									id='email'
									name='email'
									value={userData.email}
									onChange={handleChange}
									placeholder='Enter email'
									type='email'
									disabled
								/>
							</div>

							<div>
								<Label htmlFor='phone'>Phone</Label>
								<Input
									id='phone'
									name='phone'
									value={userData.phone}
									onChange={handleChange}
									placeholder='Phone Number'
								/>
							</div>

							<div>
								<Label htmlFor='employment_type'>Employment Type</Label>
								<Input
									id='employment_type'
									name='employment_type'
									value={userData.employment_type}
									onChange={handleChange}
									placeholder='Employment Type'
								/>
							</div>

							<div>
								<Label htmlFor='classification'>Classification</Label>
								<Input
									id='classification'
									name='classification'
									value={userData.classification}
									onChange={handleChange}
									placeholder='Classification'
								/>
							</div>

							<div>
								<Label htmlFor='job_title'>Job Title</Label>
								<Input
									name='job_title'
									id='job_title'
									value={userData.job_title}
									onChange={handleChange}
									placeholder='Job Title'
								/>
							</div>

							<div>
								<Label htmlFor='emp_id'>Employee ID</Label>
								<Input
									name='emp_id'
									id='emp_id'
									value={userData.emp_id}
									onChange={handleChange}
									placeholder='Employee ID'
								/>
							</div>

							<div>
								<Label htmlFor='emergency_contact_name'>Emergency Contact Name</Label>
								<Input
									id='emergency_contact_name'
									name='emergency_contact_name'
									value={userData.emergency_contact_name}
									onChange={handleChange}
									placeholder='Emergency Contact Name'
								/>
							</div>

							<div>
								<Label htmlFor='emergency_contact_relationship'>Emergency Contact Relationship</Label>
								<Input
									id='emergency_contact_relationship'
									name='emergency_contact_relationship'
									value={userData.emergency_contact_relationship}
									onChange={handleChange}
									placeholder='Relationship'
								/>
							</div>

							<div>
								<Label htmlFor='emergency_contact_phone'>Emergency Contact Phone</Label>
								<Input
									id='emergency_contact_phone'
									name='emergency_contact_phone'
									value={userData.emergency_contact_phone}
									onChange={handleChange}
									placeholder='Emergency Phone'
								/>
							</div>
						</div>

						{/* Company Information Section - Only show if user doesn't have 'none' permission */}
						{employeeData.company && !auth.user.permissions.includes('company_profile_settings.none') && (
							<div className='col-span-2 mt-4'>
								<h3 className='mb-3 text-lg font-medium'>Company Details</h3>
								<div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
									<div>
										<Label htmlFor='company_name'>Company Name</Label>
										<Input
											id='company_name'
											name='company_name'
											value={userData.company_name || ''}
											onChange={e => {
												if (
													!auth.user.permissions.includes(
														'company_profile_settings.read-only'
													)
												) {
													handleChange(e);
												}
											}}
											placeholder='Enter company name'
											disabled={auth.user.permissions.includes(
												'company_profile_settings.read-only'
											)}
										/>
									</div>

									<div>
										<Label htmlFor='company_email'>Company Email</Label>
										<Input
											id='company_email'
											name='company_email'
											value={userData.company_email || ''}
											onChange={e => {
												if (
													!auth.user.permissions.includes(
														'company_profile_settings.read-only'
													)
												) {
													handleChange(e);
												}
											}}
											placeholder='Enter company email'
											disabled={auth.user.permissions.includes(
												'company_profile_settings.read-only'
											)}
										/>
									</div>
									<div>
										<Label htmlFor='company_phone'>Company Phone</Label>
										<Input
											id='company_phone'
											name='company_phone'
											value={userData.company_phone || ''}
											onChange={e => {
												if (
													!auth.user.permissions.includes(
														'company_profile_settings.read-only'
													)
												) {
													handleChange(e);
												}
											}}
											placeholder='Enter company phone number'
											disabled={auth.user.permissions.includes(
												'company_profile_settings.read-only'
											)}
										/>
									</div>
									<div>
										<Label htmlFor='company_address'>Company Address</Label>
										<Input
											id='company_address'
											name='company_address'
											value={userData.company_address || ''}
											onChange={e => {
												if (
													!auth.user.permissions.includes(
														'company_profile_settings.read-only'
													)
												) {
													handleChange(e);
												}
											}}
											placeholder='Enter company address'
											disabled={auth.user.permissions.includes(
												'company_profile_settings.read-only'
											)}
										/>
									</div>
								</div>
							</div>
						)}
					</CardContent>

					{/* Action Buttons - No permission checks for the save button */}
					<CardFooter className='flex justify-end space-x-4'>
						<Button variant='secondary' onClick={() => router.visit('/settings')}>
							Cancel
						</Button>
						<Button onClick={handleSave} disabled={loading}>
							{loading ? 'Saving...' : 'Save Changes'}
						</Button>
					</CardFooter>
				</Card>
			</div>
		</div>
	);
}

// Apply _app.tsx layout
ProfileSettings.layout = (page: React.ReactNode) => <_app>{page}</_app>;
