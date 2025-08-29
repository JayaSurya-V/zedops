import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MailIcon, EyeIcon } from 'lucide-react';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { VendorForRFQInterface } from '@/interface/procurement/rfq.interface';

export const VENDORS = [
	{
		id: 1,
		name: 'Ramco Cement',
		email: 'contact@ramco.com',
		phone: '+1 897 3647374',
		address: '1200, Oak Street, Los Angeles, California, 90001',
		industry: 'Engineering',
		website: 'https://www.zedops.com',
		quoteStatus: 'Quote Collected',
		isMailSent: true,
	},
	{
		id: 2,
		name: 'Asian Paints',
		email: 'contact@asianpaints.com',
		phone: '+1 897 3647374',
		address: '1200, Richard Street, Dallas, Texas, 90001',
		industry: 'Interiors',
		website: 'https://www.zedops.com',
		quoteStatus: 'Mail Sent',
		isMailSent: true,
	},
	{
		id: 3,
		name: 'Finolex Cables',
		email: 'contact@finoflex.com',
		phone: '+1 897 3647374',
		address: '1200, Oak Street, Los Angeles, California, 90001',
		industry: 'Electricals',
		website: 'https://www.zedops.com',
		quoteStatus: 'Yet to Send Mail',
		isMailSent: false,
	},
];

const getBadgeProps = (status: string) => {
	switch (status) {
		case 'Quote Collected':
			return {
				label: 'Quote Received',
				className: 'bg-green-100 text-green-800 border border-green-300',
			};
		case 'Mail Sent':
			return {
				label: 'Mail Sent',
				className: 'bg-yellow-100 text-yellow-800 border border-yellow-300',
			};
		case 'Yet to Send Mail':
			return {
				label: 'Awaiting Quote',
				className: 'bg-gray-100 text-gray-800 border border-gray-300',
			};
		default:
			return {
				label: 'Unknown',
				className: 'bg-slate-100 text-slate-800 border border-slate-300',
			};
	}
};

type VendorTableProps = {
	onSelectVendor: (vendorId: string) => void;
	selectedVendor: VendorForRFQInterface[];
};

export const RFQVendorsListTable: React.FC<VendorTableProps> = ({ onSelectVendor, selectedVendor }) => {
	return (
		<div className='overflow-hidden rounded-lg border bg-white'>
			<Table className='overflow-hidden rounded-lg'>
				<TableHeader className=''>
					<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
						<TableHead className='table-head'>Vendor Name</TableHead>
						<TableHead className='table-head'>Email</TableHead>
						<TableHead className='table-head'>Phone</TableHead>
						<TableHead className='table-head'>Address</TableHead>
						<TableHead className='table-head'>Quote Status</TableHead>
						<TableHead className='table-head'>Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{selectedVendor.map(vendor => {
						const badge = getBadgeProps(vendor.quotes_status);
						return (
							<TableRow key={vendor.vendor_id} className={'divide-cell'}>
								<TableCell className='table-cell'>{vendor.vendor_name}</TableCell>
								<TableCell className='table-cell'>{vendor.vendor_email}</TableCell>
								<TableCell className='table-cell'>{vendor.vendor_phone}</TableCell>
								<TableCell className='table-cell'>{vendor.vendor_address}</TableCell>
								<TableCell className='table-cell'>
									<Badge className={`rounded-sm px-2 py-0.5 text-xs ${badge.className}`}>
										{badge.label}
									</Badge>
								</TableCell>
								<TableCell className='table-cell'>
									<div className='inline-block'>
										<Buttonxs
											icon={
												vendor.isMailSent ? (
													<EyeIcon className='h-4 w-4' />
												) : (
													<MailIcon className='h-4 w-4' />
												)
											}
											label={vendor.isMailSent ? 'View Mail' : 'Send Mail'}
											className={
												vendor.isMailSent
													? 'bg-secondary text-primary'
													: 'bg-primary text-white'
											}
											onClick={() => onSelectVendor(vendor.vendor_id + '')}
										/>
									</div>
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		</div>
	);
};
