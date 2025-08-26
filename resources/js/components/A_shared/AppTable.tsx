import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ShimmerRows } from '@/components/A_shared/Shimmer';

interface TableProps<T> {
	headers: { key: keyof T | 'actions' | 'name'; label: React.ReactNode }[];
	data: T[];
	renderCell?: (key: keyof T | 'actions' | 'name', value: any, row: T) => React.ReactNode;
	isLoading?: boolean;
}

export default function AppTable<T>({ headers, data, renderCell, isLoading }: TableProps<T>) {
	return (
		<div className='overflow-hidden rounded-lg border'>
			<Table className='w-full'>
				<TableHeader className={'bg-gray-100'}>
					<TableRow className={'text-xs/6 font-bold uppercase'}>
						{headers.map(header => (
							<TableHead className={'pl-8 font-semibold text-gray-700'} key={String(header.key)}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{isLoading ? (
						<ShimmerRows columnCount={headers.length} />
					) : data.length > 0 ? (
						data?.map((row, rowIndex) => (
							<TableRow key={rowIndex}>
								{headers.map(header => (
									<TableCell key={String(header.key)} className={'pl-8 text-gray-900'}>
										{renderCell
											? renderCell(header.key, row[header.key as keyof T], row)
											: String(row[header.key as keyof T] || '-')}
									</TableCell>
								))}
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={headers.length} className='h-24 text-center'>
								No record found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
