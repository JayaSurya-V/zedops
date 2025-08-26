import React, { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';

type CheckedState = boolean | 'indeterminate';

interface Props {
	lineItems?: any[];
	onMaterialSelectChange: (ids: string[]) => void;
	onMaterialSelectDataChange?: (items: any[]) => void;
}

export default function RFQMaterialSelection({
												 lineItems = [],
												 onMaterialSelectChange,
												 onMaterialSelectDataChange,
											 }: Props) {
	const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]); // stores codes (as strings)

	useEffect(() => {
		setSelectedMaterials(prev =>
			prev.filter(code => lineItems.some(li => String(li.code) === code))
		);
	}, [lineItems]);

	useEffect(() => {
		const selectedSet = new Set(selectedMaterials);
		const selectedItems = lineItems.filter(li => selectedSet.has(String(li.code)));
		onMaterialSelectChange(selectedMaterials);
		onMaterialSelectDataChange?.(selectedItems);
	}, [selectedMaterials, lineItems, onMaterialSelectChange, onMaterialSelectDataChange]);

	const allSelected = lineItems.length > 0 && selectedMaterials.length === lineItems.length;
	const partiallySelected =
		selectedMaterials.length > 0 && selectedMaterials.length < lineItems.length;

	const handleMaterialSelect = (itemCode: string) => {
		setSelectedMaterials(prev =>
			prev.includes(itemCode) ? prev.filter(id => id !== itemCode) : [...prev, itemCode]
		);
	};

	const handleSelectAll = (state: CheckedState) => {
		const checked = state === true;
		setSelectedMaterials(checked ? lineItems.map(m => String(m.code)) : []);
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>Select Material</CardTitle>
			</CardHeader>
			<CardContent>
				<div className='overflow-hidden rounded-lg border'>
					<Table>
						<TableHeader className='bg-gray-100'>
							<TableRow className='text-xs/6 font-bold uppercase'>
								<TableHead className='pl-8 font-semibold text-gray-700'>
									<Checkbox
										checked={allSelected ? true : partiallySelected ? 'indeterminate' : false}
										onCheckedChange={handleSelectAll}
										aria-label='Select All'
										style={{ verticalAlign: 'middle' }}
									/>
								</TableHead>
								<TableHead className='pl-8 font-semibold text-gray-700'>Item Code</TableHead>
								<TableHead className='pl-8 font-semibold text-gray-700'>Item Name</TableHead>
								<TableHead className='pl-8 font-semibold text-gray-700'>Brand</TableHead>
								<TableHead className='pl-8 font-semibold text-gray-700'>Model</TableHead>
								<TableHead className='pl-8 font-semibold text-gray-700'>Qty</TableHead>
								<TableHead className='pl-8 font-semibold text-gray-700'>UOM</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{lineItems.map(row => {
								const codeStr = String(row.code);
								return (
									<TableRow key={codeStr}>
										<TableCell className='pl-8 font-semibold text-gray-900'>
											<Checkbox
												checked={selectedMaterials.includes(codeStr)}
												onCheckedChange={() => handleMaterialSelect(codeStr)}
												aria-label={`Select ${row.name}`}
												style={{ verticalAlign: 'middle' }}
											/>
										</TableCell>
										<TableCell className='pl-8 font-semibold text-gray-900'>{codeStr}</TableCell>
										<TableCell className='pl-8 text-gray-900'>{row.name}</TableCell>
										<TableCell className='pl-8 text-gray-900'>{row.brand.name ?? '-'}</TableCell>
										<TableCell className='pl-8 text-gray-900'>{row.model ?? '-'}</TableCell>
										<TableCell className='pl-8 text-gray-900'>{row.required_qty}</TableCell>
										<TableCell className='pl-8 capitalize text-gray-900'>{row.uom.name ?? '-'}</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</div>
			</CardContent>
		</Card>
	);
}
