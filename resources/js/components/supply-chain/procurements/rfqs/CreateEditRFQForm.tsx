import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { SaveIcon, SendIcon } from 'lucide-react';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/solid';
import RFQVendorSelection from '@/components/supply-chain/procurements/rfqs/RFQVendorSelection';
import RFQMaterialSelection from '@/components/supply-chain/procurements/rfqs/RFQMaterialSelection';
import { PurchaseRequestInterface } from '@/interface/request/purchase-request.interface';
import { getPriorityBadge } from '@/lib/priorityUtils';
import moment from 'moment/moment';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';
import { RFQInterface } from '@/interface/procurement/rfq.interface';

interface Props {
	request?: PurchaseRequestInterface | null;
	rfqData?: RFQInterface | null;
}

export default function CreateEditRFQForm({ request, rfqData }: Props) {
	const [dueDate, setDueDate] = useState('');
	const [notes, setNotes] = useState('');
	const [selectedVendorIds, setSelectedVendorIds] = useState<number[]>([]);
	const [selectedMaterialIds, setSelectedMaterialIds] = useState<any[]>([]);
	const [selectedMaterials, setSelectedMaterials] = useState<any[]>([]);

	const [loading, setLoading] = useState(false);
	const isEditMode = !!rfqData?.rfq_id;

	const buildPayload = (status: string) => {
		return {
			purchase_request_id: request?.id ?? null,
			due_date: dueDate || null,
			notes: notes || '',
			status: status,
			project_id: request?.project_id ?? null,
			line_items: selectedMaterials.map(item => ({
				material_id: item.material_id ?? null,
				item_code: item.code ?? item.item_code ?? '',
				item_name: item.name ?? item.item_name ?? '',
				brand: item.brand.name ?? '',
				model: item.model ?? '',
				quantity: item.required_qty ?? item.quantity ?? 0,
				uom: item.uom.name ?? '',
			})),
			rfq_vendors: selectedVendorIds,
		};
	};

	const handleConfirm = async (status: string) => {
		const payload = buildPayload(status);
		setLoading(true);

		try {
			if (!isEditMode) {
				await handleCreateRFQ(payload);
			} else {
				await handleEditRFQ(payload);
			}
		} catch (err) {
			console.error(err);
			setLoading(false);
		}
	};

	const handleCreateRFQ = async (payload: any) => {
		router.post(route('rfqs.add'), payload, {
			preserveScroll: true,
			onSuccess: () => {
				Toast.success('RFQ Created Successfully');
				router.visit('/supply-chain/procurements');
			},
			onError: errors => {
				console.error('Create error:', errors);
				Toast.error(Object.values(errors)[0]);
			},
			onFinish: () => setLoading(false),
		});
	};

	const handleEditRFQ = async (payload: any) => {
		router.put(route('rfqs.update', { id: rfqData?.rfq_id }), payload, {
			preserveScroll: true,
			onSuccess: () => {
				Toast.success('RFQ Updated');
				router.visit('/supply-chain/procurements');
			},
			onError: errors => {
				console.error('Update error:', errors);
				Toast.error('Please try again.');
			},
			onFinish: () => setLoading(false),
		});
	};

	useEffect(() => {
		if (!!rfqData) {
			setDueDate(rfqData?.due_date ?? '');
			setNotes(rfqData?.notes ?? '');
			setSelectedVendorIds([...new Set(rfqData?.rfq_vendors?.map(vendor => Number(vendor.vendor_id)) ?? [])]);
			setSelectedMaterialIds([...new Set(rfqData?.line_items?.map(item => String(item.material_id)) ?? [])]);
			setSelectedMaterials(rfqData?.line_items ?? []);
		}
	}, [rfqData]);

	return (
		<div className='mt-12 space-y-3 px-3'>
			<Card>
				<CardHeader>
					<CardTitle>Purchase Request Information</CardTitle>
				</CardHeader>
				<CardContent>
					<dl className='mt-2 grid grid-cols-1 gap-x-12 gap-y-6 px-3 md:grid-cols-2'>
						<div>
							<dt className='mb-1 text-xs font-semibold uppercase text-gray-500'>Purchase Request ID</dt>
							<dd className='mt-1.5 flex text-sm font-semibold underline'>
								{request?.request_id ?? rfqData?.pr_id ?? '-'}
								<ArrowTopRightOnSquareIcon
									className={'my-auto ml-2 h-4 w-4 cursor-pointer text-gray-500'}
								/>
							</dd>
						</div>
						<div>
							<dt className='mb-1 text-xs font-semibold uppercase text-gray-500'>Project</dt>
							<dd className='mt-1.5 flex text-sm font-semibold underline'>
								{request?.project_name ?? rfqData?.project_name ?? '-'}
								<ArrowTopRightOnSquareIcon
									className={'my-auto ml-2 h-4 w-4 cursor-pointer text-gray-500'}
								/>
							</dd>
						</div>
						<div>
							<dt className='mb-1 mt-1.5 text-xs font-semibold uppercase text-gray-500'>Requester</dt>
							<dd className='text-sm font-semibold'>
								{request?.created_by ?? rfqData?.request_by ?? '-'}
							</dd>
						</div>
						<div>
							<dt className='mb-1 mt-1.5 text-xs font-semibold uppercase text-gray-500'>Priority</dt>
							<dd className='text-sm font-semibold'>{getPriorityBadge(request?.priority ?? '-')}</dd>
						</div>
						<div>
							<dt className='mb-1 mt-1.5 text-xs font-semibold uppercase text-gray-500'>
								Requested Date
							</dt>
							<dd className='text-sm font-semibold'>
								{moment(request?.created_at).format('DD MMM, YYYY • HH:MM a')}
							</dd>
						</div>
					</dl>
				</CardContent>
			</Card>

			<RFQMaterialSelection
				lineItems={request?.items ?? []}
				selectedMaterialLists={selectedMaterials}
				onMaterialSelectChange={ids => setSelectedMaterialIds(ids)}
				onMaterialSelectDataChange={items => setSelectedMaterials(items)}
			/>

			<RFQVendorSelection
				onVendorSelectChange={ids => setSelectedVendorIds(ids)}
				selectedVendorIds={selectedVendorIds ?? []}
			/>

			<Card>
				<CardHeader>
					<CardTitle>RFQ Details</CardTitle>
				</CardHeader>
				<CardContent className='grid grid-cols-1 gap-8 md:grid-cols-2'>
					<div>
						<Label>Due Date</Label>
						<Input
							type='date'
							className='mt-2'
							value={dueDate}
							onChange={e => setDueDate(e.target.value)}
						/>
					</div>
					<div>
						<Label>Notes/Instructions</Label>
						<Textarea
							className='mt-2'
							value={notes}
							onChange={e => setNotes(e.target.value)}
							rows={3}
							placeholder='Add any notes for vendor (optional)'
						/>
					</div>
				</CardContent>
			</Card>

			<div className='flex justify-end space-x-2'>
				<Button
					variant='outline'
					className='bg-white text-gray-700'
					disabled={loading}
					onClick={() => handleConfirm('draft')}
				>
					<SaveIcon className='h-4 w-4' />
					Save as Draft
				</Button>

				<Button
					variant='default'
					disabled={loading || selectedVendorIds.length === 0 || selectedMaterials.length === 0}
					onClick={() => handleConfirm('pending')}
				>
					<SendIcon className='h-4 w-4' />
					Submit RFQ
				</Button>
			</div>
		</div>
	);
}
