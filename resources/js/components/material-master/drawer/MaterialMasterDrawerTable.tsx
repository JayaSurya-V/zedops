import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';

export function MaterialMasterDrawerTable({
	data,
	selected,
	onSelectAll,
	onSelectOne,
}: {
	data: any[];
	selected: number[];
	onSelectAll: () => void;
	onSelectOne: (id: number) => void;
}) {
	const allChecked = data.length > 0 && data.every(item => selected.includes(item.id));

	return (
		<div className='overflow-hidden rounded-lg border'>
			<Table className={'rounded-lg'}>
				<TableHeader className={'bg-gray-100'}>
					<TableRow className={'text-xs/6 font-bold uppercase'}>
						<TableHead className={'pl-4 font-semibold text-gray-700'}>
							<Checkbox
								checked={allChecked}
								onCheckedChange={onSelectAll}
								aria-label='Select all'
								className='h-4 w-4 shrink-0 align-middle'
							/>
						</TableHead>
						<TableHead className={'pl-4 font-semibold text-gray-700'}>Item Code</TableHead>
						<TableHead className={'pl-4 font-semibold text-gray-700'}>Material Name</TableHead>
						<TableHead className={'pl-4 font-semibold text-gray-700'}>Specification</TableHead>
						<TableHead className={'pl-4 font-semibold text-gray-700'}>Brand & Model</TableHead>
						{/*<TableHead className={'pl-4 font-semibold text-gray-700'}>Category</TableHead>*/}
					</TableRow>
				</TableHeader>
				<TableBody>
					{data.map(mat => (
						<TableRow key={mat.id}>
							<TableCell className={'pl-4 text-gray-900'}>
								<Checkbox
									className='h-4 w-4 shrink-0 align-middle'
									checked={selected.includes(mat.id)}
									onCheckedChange={() => onSelectOne(mat.id)}
								/>
							</TableCell>
							<TableCell className={'pl-4 text-gray-900'}>
								<span className='font-medium'>{mat.item_code}</span>
							</TableCell>
							<TableCell className={'pl-4 text-gray-900'}>
								<span className='font-medium'>{mat.name ?? '-'}</span>
								<div className='text-xs'>{mat.description ?? '-'}</div>
							</TableCell>
							<TableCell className={'pl-4 font-medium text-gray-900'}>
								{mat.specification_desc ?? '-'}
							</TableCell>
							<TableCell className={'pl-4 text-gray-900'}>
								<span className='font-medium'>
									{mat.brand ? `${mat.brand.name} ${mat.model || ''}` : '-'}
								</span>
								<div className='text-xs'>{mat.model}</div>
							</TableCell>
							{/*<TableCell className={'pl-4 text-gray-900'}>*/}
							{/*	<span className='font-medium'>*/}
							{/*		{mat.main_category_name ?? '-'}*/}
							{/*	</span>*/}
							{/*	<div className='text-xs'>*/}
							{/*		{mat.sub_category_name ?? '-'}*/}
							{/*	</div>*/}
							{/*</TableCell>*/}
						</TableRow>
					))}
					{data.length === 0 && (
						<TableRow>
							<TableCell colSpan={9} className='py-6 text-center text-muted-foreground'>
								No materials found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
