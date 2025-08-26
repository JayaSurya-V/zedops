import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui';
import { Textarea } from '@/components/ui/textarea';
import React, { useState } from 'react';

const requestInfo = {
	mrId: 'MR100111',
	projectName: 'AIIMS Medical College - Phase 1',
	requester: 'Ajay Sharvesh (Site Manager)',
	priority: 'High',
	requestedDate: '24 July 2025, 11:00AM'
};

const vendorList = [
	{ id: 1, name: 'Sharma Traders', email: 'sharma@traders.com', address: 'MG Road, Delhi', phone: '9999999999' },
	{ id: 2, name: 'BuildWell Supplies', email: 'contact@buildwell.com', address: 'HSR Layout, Bangalore', phone: '8888888888' },
];

export function VendorMailPrep() {

	const [vendorMsgs, setVendorMsgs] = useState(
		Object.fromEntries(vendorList.map(v => [v.id, { subject: '', body: '' }]))
	);

	const handleVendorMsgChange = (vendorId: number, field: 'subject' | 'body', value: string) => {
		setVendorMsgs(prev => ({
			...prev,
			[vendorId]: { ...prev[vendorId], [field]: value }
		}));
	};

	return (
		<div>
			<div className='text-xl font-bold mb-2'>Vendors</div>
			<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
				{vendorList.map(vendor => (
					<Card key={vendor.id}>
						<CardHeader>
							<CardTitle>{vendor.name}</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='text-sm text-muted-foreground mb-1'>
								<span>Email:</span> <span className='font-semibold'>{vendor.email}</span><br/>
								<span>Phone:</span> <span className='font-semibold'>{vendor.phone}</span><br/>
								<span>Address:</span> <span className='font-semibold'>{vendor.address}</span>
							</div>
							{/* Email Preview Editor */}
							<div className='mt-4 space-y-2'>
								<Label>Email Subject</Label>
								<Input
									value={vendorMsgs[vendor.id]?.subject || ''}
									onChange={e => handleVendorMsgChange(vendor.id, 'subject', e.target.value)}
									placeholder={`RFQ for ${requestInfo.projectName}`}
								/>
								<Label>Message Body</Label>
								{/*<Textarea
									rows={4}
									value={vendorMsgs[vendor.id]?.body || ''}
									onChange={e => handleVendorMsgChange(vendor.id, 'body', e.target.value)}
									placeholder={`Dear ${vendor.name},\n\nPlease provide your best quote for the following materials:\n${selectedMaterialRows.map(m => `- ${m.itemName} (${m.quantity} ${m.uom})`).join('\n')}\n\nRegards,\n${requestInfo.requester}`}
								/>*/}
								<div className='mt-2 text-xs text-muted-foreground'>
									<b>Material Preview:</b>
									<ul className='list-disc ml-5'>
										{/*{selectedMaterialRows.map(m => (
											<li key={m.itemCode}>
												{m.itemName} ({m.quantity} {m.uom}) — {m.brand} / {m.model}
											</li>
										))}*/}
									</ul>
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>
		</div>
	)
}
