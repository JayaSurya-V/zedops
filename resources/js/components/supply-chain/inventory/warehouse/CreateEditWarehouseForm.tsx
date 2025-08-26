import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

export const STATUS = [
	{ label: 'Active', value: 'active' },
	{ label: 'Inactive', value: 'inactive' },
	{ label: 'Maintenance', value: 'maintenance' },
];

export const TYPES = [
	{ label: 'Site', value: 'site' },
	{ label: 'Main', value: 'main' },
	{ label: 'Secondary', value: 'secondary' },
];

export default function CreateEditWarehouseForm() {
	const [formData, setFormData] = useState({
		name: '',
		type: '',
		manager: '',
		phone: '',
		email: '',
		status: '',
		address: '',
		city: '',
		state: '',
		zipcode: '',
	});

	const handleChange = (field: string, value: string) => {
		setFormData(prev => ({ ...prev, [field]: value }));
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		console.log('Form Data:', formData);
	};

	return (
		<div className='mt-3 flex w-full flex-col px-3'>

			{/*<div className='ml-1 px-2 mb-4 mt-2'>
				<div className='text-base font-bold'>Warehouse Stats</div>
				<div className='mt-1 text-sm font-medium text-gray-500'>Warehouse stats and details</div>
			</div>*/}

			<div className='space-y-3'>
				<div className='rounded-lg border bg-white px-6 py-6'>
					<form onSubmit={handleSubmit} className='grid grid-cols-2 gap-5'>
						<div className='col-span-1'>
							<label className={'ml-1 text-sm font-medium'}>Warehouse Name</label>
							<Input
								className={'mt-2'}
								placeholder='Enter warehouse name'
								value={formData.name}
								onChange={e => handleChange('name', e.target.value)}
							/>
						</div>

						<div>
							<label className={'ml-1 text-sm font-medium'}>Type</label>
							<div className={'mt-2'}>
								<Select onValueChange={value => handleChange('type', value)}>
									<SelectTrigger>
										<SelectValue placeholder='Select type' />
									</SelectTrigger>
									<SelectContent>
										{TYPES.map(type => (
											<SelectItem key={type.value} value={type.value}>
												{type.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						<div>
							<label className={'ml-1 text-sm font-medium'}>Manager Name</label>
							<div className={'mt-2'}>
								<Input
									placeholder='Manager full name'
									value={formData.manager}
									onChange={e => handleChange('manager', e.target.value)}
								/>
							</div>
						</div>

						<div>
							<label className={'ml-1 text-sm font-medium'}>Phone</label>
							<div className={'mt-2'}>
								<Input
									placeholder='Manager phone'
									type='tel'
									value={formData.phone}
									onChange={e => handleChange('phone', e.target.value)}
								/>
							</div>
						</div>

						<div>
							<label className={'ml-1 text-sm font-medium'}>Email</label>
							<div className={'mt-2'}>
								<Input
									placeholder='Manager email'
									type='email'
									value={formData.email}
									onChange={e => handleChange('email', e.target.value)}
								/>
							</div>
						</div>

						<div>
							<label className={'ml-1 text-sm font-medium'}>Status</label>
							<div className={'mt-2'}>
								<Select onValueChange={value => handleChange('status', value)}>
									<SelectTrigger>
										<SelectValue placeholder='Select status' />
									</SelectTrigger>
									<SelectContent>
										{STATUS.map(status => (
											<SelectItem key={status.value} value={status.value}>
												{status.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className='col-span-2 mt-6'>
							<label className={'ml-1 text-sm font-medium'}>Address</label>
							<div className={'mt-2'}>
								<Input
									placeholder='Warehouse address'
									value={formData.address}
									onChange={e => handleChange('address', e.target.value)}
								/>
							</div>
						</div>

						<div>
							<label className={'ml-1 text-sm font-medium'}>City</label>
							<div className={'mt-2'}>
								<Input
									placeholder='City'
									value={formData.city}
									onChange={e => handleChange('city', e.target.value)}
								/>
							</div>
						</div>

						<div>
							<label className={'ml-1 text-sm font-medium'}>State</label>
							<div className={'mt-2'}>
								<Input
									placeholder='State'
									value={formData.state}
									onChange={e => handleChange('state', e.target.value)}
								/>
							</div>
						</div>

						<div>
							<label className={'ml-1 text-sm font-medium'}>Zipcode</label>
							<div className={'mt-2'}>
								<Input
									placeholder='Zipcode'
									value={formData.zipcode}
									onChange={e => handleChange('zipcode', e.target.value)}
								/>
							</div>
						</div>

						<div className='col-span-2'>
							<Button type='submit' className='w-full'>
								Submit
							</Button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
