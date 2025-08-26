import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import _app from '@/pages/_app';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Trash, Bell, Plus } from 'lucide-react';
import BackButton from '@/components/A_shared/BackButton';
import POSummary from '@/components/supply-chain/purchase-orders/POSummary';
import { RFQItemsList } from '@/components/supply-chain/procurements/rfq-details/RFQItemsList';
import { POItemsList } from '@/components/supply-chain/purchase-orders/POItemsList';

interface POItem {
	id: string;
	name: string;
	quantity: number;
	unit: string;
	unitRate: number;
	total: number;
}

const MATERIALS = [
	{
		id: 1,
		itemCode: 'PC1000',
		name: 'Portland Cement - UltraTech',
		spec: 'General construction cement',
		inStock: 1000,
		mainCategory: 1,
		subCategory: 101,
		brand: 'ultratech',
		model: 'OPC 43 Grade',
		itemType: 'goods',
		uom: 'kgs',
		balEstQty: 450,
		unitPrice: 350,
		totalPrice: 350000,
	},
	{
		id: 2,
		itemCode: 'PC1001',
		name: 'TMT Bar 16mm - Tata',
		spec: 'Thermo-Mechanically Treated bars',
		inStock: 300,
		mainCategory: 2,
		subCategory: 201,
		brand: 'tata',
		model: 'TMT 500D',
		itemType: 'goods',
		uom: 'nos',
		balEstQty: 123,
		unitPrice: 600,
		totalPrice: 180000,
	},
	{
		id: 3,
		itemCode: 'EC1000',
		name: 'Electrical Cable - Havells',
		spec: 'Copper Armoured',
		inStock: 500,
		mainCategory: 3,
		subCategory: 301,
		brand: 'havells',
		model: 'Havells 3C 1.5mm',
		uom: 'mts',
		itemType: 'goods',
		balEstQty: 300,
		unitPrice: 50,
		totalPrice: 15000,
	},
];

export default function CreatePurchaseOrderPage() {
	const [poNumber, setPONumber] = useState('');
	const [vendor, setVendor] = useState('');
	const [project, setProject] = useState('');
	const [deliveryLocation, setDeliveryLocation] = useState('');
	const [deliveryTimeline, setDeliveryTimeline] = useState('');
	const [paymentTerms, setPaymentTerms] = useState('');
	const [remarks, setRemarks] = useState('');
	const [notifyRole, setNotifyRole] = useState('');
	const [items, setItems] = useState<POItem[]>([{ id: '1', name: '', quantity: 0, unit: '', unitRate: 0, total: 0 }]);

	const vendors = ['TechCorp Solutions', 'BuildMaster Inc', 'SupplyChain Ltd', 'ElectroWorks', 'InnovateSupply Co'];

	const projects = [
		'Office Renovation',
		'Warehouse Expansion',
		'IT Infrastructure',
		'Security System',
		'Manufacturing Upgrade',
	];

	const roles = [
		'Project Manager',
		'ProcurementOld Manager',
		'Finance Manager',
		'Operations Manager',
		'Site Supervisor',
	];

	useEffect(() => {
		const generatePONumber = () => {
			const year = new Date().getFullYear();
			const month = String(new Date().getMonth() + 1).padStart(2, '0');
			const random = Math.floor(Math.random() * 1000)
				.toString()
				.padStart(3, '0');
			return `PO-${year}-${month}-${random}`;
		};

		setPONumber(generatePONumber());
	}, []);

	useEffect(() => {
		if (1) {
			const mockRFQData = {
				vendor: 'TechCorp Solutions',
				project: 'Office Renovation',
				deliveryLocation: 'Building A, Floor 3',
				deliveryTimeline: '30 days',
				paymentTerms: 'Net 30',
				remarks: 'From RFQ #RFQ-2024-001 - Approved quote for office furniture and equipment',
				items: [
					{ id: '1', name: 'Office Chairs', quantity: 20, unit: 'pcs', unitRate: 250, total: 5000 },
					{ id: '2', name: 'Standing Desks', quantity: 15, unit: 'pcs', unitRate: 800, total: 12000 },
					{ id: '3', name: 'Conference Table', quantity: 2, unit: 'pcs', unitRate: 1500, total: 3000 },
				],
			};

			setVendor(mockRFQData.vendor);
			setProject(mockRFQData.project);
			setDeliveryLocation(mockRFQData.deliveryLocation);
			setDeliveryTimeline(mockRFQData.deliveryTimeline);
			setPaymentTerms(mockRFQData.paymentTerms);
			setRemarks(mockRFQData.remarks);
			setItems(mockRFQData.items);
		}
	}, [1]);

	const addItem = () => {
		const newItem: POItem = {
			id: Date.now().toString(),
			name: '',
			quantity: 0,
			unit: '',
			unitRate: 0,
			total: 0,
		};
		setItems([...items, newItem]);
	};

	const removeItem = (id: string) => {
		if (items.length > 1) {
			setItems(items.filter(item => item.id !== id));
		}
	};

	const updateItem = (id: string, field: keyof POItem, value: string | number) => {
		setItems(
			items.map(item => {
				if (item.id === id) {
					const updatedItem = { ...item, [field]: value };
					if (field === 'quantity' || field === 'unitRate') {
						updatedItem.total = Number(updatedItem.quantity) * Number(updatedItem.unitRate);
					}
					return updatedItem;
				}
				return item;
			})
		);
	};

	const calculateTotalValue = () => {
		return items.reduce((sum, item) => sum + item.total, 0);
	};

	const handleSubmit = (isDraft = false) => {
		const poData = {
			poNumber,
			vendor,
			project,
			deliveryLocation,
			deliveryTimeline,
			paymentTerms,
			remarks,
			notifyRole,
			items,
			totalValue: calculateTotalValue(),
			status: isDraft ? 'draft' : 'pending-approval',
			createdDate: new Date().toISOString(),
		};
		console.log('Creating PO:', poData);
	};

	return (
		<div className='min-h-screen bg-gray-50'>
			<div className='mx-auto px-4 sm:px-6 lg:px-8'>
				<div className='flex items-center justify-between py-6'>
					<div className='flex items-center gap-4'>
						<BackButton to={''} />
						<div>
							<h1 className='text-2xl font-bold text-gray-900'>
								{1 ? 'Generate Purchase Order' : 'Create New Purchase Order'}
							</h1>
							<p className='text-gray-600'>
								{1 ? 'Auto-populated from finalized RFQ' : 'Create a new purchase order from scratch'}
							</p>
						</div>
					</div>
				</div>
			</div>

			<main className='mx-auto px-4 pb-12 sm:px-6 lg:px-8'>
				<div className='grid grid-cols-12 gap-3'>
					<div className='col-span-9'>
						<div className=''>
							<div className='rounded-lg border bg-white px-3 py-3'>
								<div className='rounded-lg border bg-gray-100 p-3'>
									<div className='mb-4 ml-1 flex items-start justify-between'>
										<div className='ml-1'>
											<div className='text-base font-bold'>
												{1 ? 'Purchase Order Details' : 'Create New Purchase Order'}
											</div>
											<div className='mt-1 text-sm font-medium text-gray-500'>
												{1
													? 'Review and confirm the details before generating the purchase order.'
													: 'Fill in the details to create a new purchase order.'}
											</div>
										</div>
									</div>

									<div className='space-y-4 rounded-lg border bg-white p-6'>
										<div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
											<div>
												<label htmlFor='poNumber' className={'ml-1 text-sm font-medium'}>
													PO Number *
												</label>
												<Input
													id='poNumber'
													value={poNumber}
													readOnly
													className='mt-2 bg-gray-50'
												/>
											</div>
											<div>
												<label htmlFor='vendor' className={'ml-1 text-sm font-medium'}>
													Vendor Name *
												</label>
												<div className='mt-2'>
													<Select value={vendor} onValueChange={setVendor}>
														<SelectTrigger>
															<SelectValue placeholder='Select vendor' />
														</SelectTrigger>
														<SelectContent>
															{vendors.map(v => (
																<SelectItem key={v} value={v}>
																	{v}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</div>
										</div>

										<div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
											<div>
												<label htmlFor='project' className={'ml-1 text-sm font-medium'}>
													Project *
												</label>
												<div className={'mt-2'}>
													<Select value={project} onValueChange={setProject}>
														<SelectTrigger>
															<SelectValue placeholder='Select project' />
														</SelectTrigger>
														<SelectContent>
															{projects.map(p => (
																<SelectItem key={p} value={p}>
																	{p}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</div>
											<div>
												<label
													htmlFor='deliveryLocation'
													className={'ml-1 text-sm font-medium'}
												>
													Delivery Location
												</label>
												<Input
													id='deliveryLocation'
													className={'mt-2'}
													value={deliveryLocation}
													onChange={e => setDeliveryLocation(e.target.value)}
													placeholder='Enter delivery address'
												/>
											</div>
										</div>

										<div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
											<div>
												<label
													htmlFor='deliveryTimeline'
													className={'ml-1 text-sm font-medium'}
												>
													Delivery Timeline
												</label>
												<Input
													id='deliveryTimeline'
													className={'mt-2'}
													value={deliveryTimeline}
													onChange={e => setDeliveryTimeline(e.target.value)}
													placeholder='e.g., 30 days'
												/>
											</div>
											<div>
												<label htmlFor='paymentTerms' className={'ml-1 text-sm font-medium'}>
													Payment Terms
												</label>
												<Input
													id='paymentTerms'
													className={'mt-2'}
													value={paymentTerms}
													onChange={e => setPaymentTerms(e.target.value)}
													placeholder='e.g., Net 30'
												/>
											</div>
										</div>

										<div>
											<label htmlFor='notifyRole' className={'ml-1 text-sm font-medium'}>
												Notify Role
											</label>
											<div className='mt-2'>
												<Select value={notifyRole} onValueChange={setNotifyRole}>
													<SelectTrigger>
														<SelectValue placeholder='Select role to notify' />
													</SelectTrigger>
													<SelectContent>
														{roles.map(role => (
															<SelectItem key={role} value={role}>
																{role}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											</div>
											<p className='mt-2 flex text-sm text-gray-500'>
												<Bell className='mr-1 mt-0.5 inline h-4 w-4' />
												<span className='my-auto'>
													This role will be notified when the PO is created
												</span>
											</p>
										</div>

										<div>
											<label htmlFor='remarks' className={'ml-1 text-sm font-medium'}>
												Remarks
											</label>
											<Textarea
												className={'mt-2'}
												id='remarks'
												value={remarks}
												onChange={e => setRemarks(e.target.value)}
												placeholder='Additional notes or comments'
												rows={3}
											/>
										</div>
									</div>
								</div>
							</div>
						</div>

						<div className='mt-4'>
							<div className='rounded-lg border bg-gray-100 p-3'>
								<div className='mb-4 ml-1 flex items-start justify-between'>
									<div className='ml-1'>
										<div className='text-base font-bold'>Items Requested for Purchase</div>
										<div className='mt-1 text-sm font-medium text-gray-500'>
											Items that need to be purchased from the selected vendor.
										</div>
									</div>
								</div>
								<POItemsList materialItems={MATERIALS} />
							</div>
						</div>
					</div>

					<div className='col-span-3'>
						<POSummary
							items={items}
							handleSubmit={handleSubmit}
							calculateTotalValue={calculateTotalValue}
						/>
					</div>
				</div>
			</main>
		</div>
	);
}

CreatePurchaseOrderPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
