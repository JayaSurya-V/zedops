import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { EyeIcon, PencilIcon, Trash2Icon, FileEditIcon } from 'lucide-react';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { MailIcon } from 'lucide-react';

export const QUOTATIONS = [
	{
		id: 1,
		name: 'Ramco Cement',
		email: 'contact@ramco.com',
		phone: '+1 897 3647374',
		address: '1200 Oak Street, LA, CA',
		dueDate: '30 July 2025',
		quoteDate: '24 July 2025',
		totalAmount: '₹1,25,000',
		validUntil: '10 Aug 2025',
		status: 'Quote Collected',
	},
	{
		id: 2,
		name: 'Asian Paints',
		email: 'contact@asianpaints.com',
		phone: '+1 897 3647374',
		address: '1200 Richard Street, Dallas, TX',
		dueDate: '30 July 2025',
		quoteDate: '25 July 2025',
		totalAmount: '₹97,800',
		validUntil: '8 Aug 2025',
		status: 'Quote Finalized',
	},
	{
		id: 3,
		name: 'Finolex Cables',
		email: 'contact@finoflex.com',
		phone: '+1 897 3647374',
		address: '1200 Oak Street, LA, CA',
		dueDate: '30 July 2025',
		quoteDate: '-',
		totalAmount: '-',
		validUntil: '-',
		status: 'Quote Rejected',
	},
];

const getBadgeProps = (status: string) => {
	switch (status) {
		case 'Quote Collected':
			return {
				label: 'Quote Collected',
				className: 'bg-blue-100 text-blue-800 border border-blue-300',
			};
		case 'Quote Finalized':
			return {
				label: 'Finalized',
				className: 'bg-green-100 text-green-800 border border-green-300',
			};
		case 'Quote Rejected':
			return {
				label: 'Rejected',
				className: 'bg-red-100 text-red-800 border border-red-300',
			};
		default:
			return {
				label: 'Unknown',
				className: 'bg-slate-100 text-slate-800 border border-slate-300',
			};
	}
};

type QuotationTableProps = {
	onSelectQuote: (vendorId: string) => void;
	setShowForm: (show: boolean) => void;
	setViewMode: (value: boolean) => void;
};

export const QuotationListTable: React.FC<QuotationTableProps> = ({ onSelectQuote, setShowForm, setViewMode }) => {
	return (
		<div className='overflow-hidden rounded-lg border bg-white'>
			<Table className='overflow-hidden rounded-lg'>
				<TableHeader className=''>
					<TableRow className='divide-cell text-xs/6 font-bold uppercase'>
						<TableHead className='table-head'>Vendor Name</TableHead>
						<TableHead className='table-head'>RFQ Due Date</TableHead>
						<TableHead className='table-head'>Quote Collected</TableHead>
						<TableHead className='table-head'>Total Amount</TableHead>
						<TableHead className='table-head'>Valid Until</TableHead>
						<TableHead className='table-head'>Status</TableHead>
						<TableHead className='table-head'>Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{QUOTATIONS.map(vendor => {
						const badge = getBadgeProps(vendor.status);
						return (
							<TableRow key={vendor.id} className={'divide-cell'}>
								<TableCell className='table-cell'>
									<div className='cursor-pointer underline'>{vendor.name}</div>
								</TableCell>
								<TableCell className='table-cell'>{vendor.dueDate}</TableCell>
								<TableCell className='table-cell'>{vendor.quoteDate}</TableCell>
								<TableCell className='table-cell'>{vendor.totalAmount}</TableCell>
								<TableCell className='table-cell'>{vendor.validUntil}</TableCell>
								<TableCell className='pl-8'>
									<Badge className={`rounded-sm px-2 py-0.5 text-xs ${badge.className}`}>
										{badge.label}
									</Badge>
								</TableCell>
								<TableCell className='space-x-2 pl-4'>
									<div className='flex space-x-2'>
										<Buttonxs
											icon={<PencilIcon className='h-4 w-4' />}
											label='Enter Quotation'
											className='bg-primary text-white'
											onClick={() => {
												onSelectQuote(vendor.id + '');
												setViewMode(false);
												setShowForm(true);
											}}
										/>
										<Buttonxs
											icon={<EyeIcon className='h-4 w-4' />}
											label='View'
											className='bg-accent text-white'
											onClick={() => {
												onSelectQuote(vendor.id + '');
												setViewMode(true);
												setShowForm(true);
											}}
										/>

										{/* <Buttonxs
											icon={<Trash2Icon className='h-4 w-4' />}
											label='Delete'
											className='bg-destructive text-white'
											onClick={() => onSelectQuote(vendor.id + '')}
										/> */}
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
