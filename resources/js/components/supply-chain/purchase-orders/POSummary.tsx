import React from 'react';
import { Button } from '@/components/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface POItem {
	id: string;
	name: string;
	quantity: number;
	unit: string;
	unitRate: number;
	total: number;
}

export default function POSummary({
	items,
	handleSubmit,
	calculateTotalValue,
}: {
	items: POItem[];
	handleSubmit: (isDraft: boolean) => void;
	calculateTotalValue: () => number;
}) {
	return (
		<div className='lg:col-span-1'>
			<div className='sticky top-20'>
				<div className='rounded-lg border bg-white p-4'>
					<div className='ml-1'>
						<div className='text-base font-bold'>Order Summary</div>
						<div className='mt-1 text-sm font-medium text-gray-500'>
							Review your order details before submission.
						</div>
					</div>

					<div className='mt-4 rounded-lg border bg-gray-100 p-4'>
						<div className='space-y-2 text-base'>
							<div className='flex justify-between'>
								<span className='text-gray-600'>Total Items:</span>
								<span className='font-medium'>{items.length}</span>
							</div>
							<div className='flex justify-between'>
								<span className='text-gray-600'>Total Quantity:</span>
								<span className='font-medium'>
									{items.reduce((sum, item) => sum + item.quantity, 0)}
								</span>
							</div>
							<div className='border-t pt-4'>
								<div className='flex justify-between text-lg font-bold'>
									<span>Total Value:</span>
									<span>${calculateTotalValue().toLocaleString()}</span>
								</div>
							</div>

							<div className='space-y-3 pt-4'>
								<Button onClick={() => handleSubmit(false)} className='w-full'>
									Submit PO for Approval
								</Button>
								<Button
									onClick={() => handleSubmit(true)}
									variant='outline'
									className='w-full bg-white'
								>
									Save as Draft
								</Button>
							</div>

							{1 && (
								<div className='mt-6 rounded-lg p-4'>
									<h4 className='font-medium'>Generated from RFQ</h4>
									<p className='mt-1 text-sm'>This PO was auto-populated from RFQ #{1}</p>
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
