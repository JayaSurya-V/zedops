import React, { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';

type CheckedState = boolean | 'indeterminate';

interface Props {
	selectedMaterialLists?: any[];
	lineItems?: any[];
	onMaterialSelectChange: (ids: string[]) => void;
	onMaterialSelectDataChange?: (items: any[]) => void;
}

export default function RFQMaterialSelection({
	selectedMaterialLists,
	lineItems = [],
	onMaterialSelectChange,
	onMaterialSelectDataChange,
}: Props) {
	const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);

	useEffect(() => {
		if (selectedMaterialLists && selectedMaterialLists.length > 0) {
			const ids = selectedMaterialLists.map(item =>
				typeof item === 'object' ? String(item.material_id) : String(item)
			);
			setSelectedMaterials(ids);
		}
	}, [selectedMaterialLists]);

	const getMaterialKey = (row: any) => String(row.material_id);

	useEffect(() => {
		setSelectedMaterials(prev => prev.filter(key => lineItems.some(li => getMaterialKey(li) === key)));
	}, [lineItems]);

	useEffect(() => {
		const selectedSet = new Set(selectedMaterials);
		const selectedItems = lineItems.filter(li => selectedSet.has(getMaterialKey(li)));
		onMaterialSelectChange(selectedMaterials);
		onMaterialSelectDataChange?.(selectedItems);
	}, [selectedMaterials, lineItems, onMaterialSelectChange, onMaterialSelectDataChange]);

	const allSelected = lineItems.length > 0 && selectedMaterials.length === lineItems.length;
	const partiallySelected = selectedMaterials.length > 0 && selectedMaterials.length < lineItems.length;

	const handleMaterialSelect = (key: string) => {
		setSelectedMaterials(prev => (prev.includes(key) ? prev.filter(id => id !== key) : [...prev, key]));
	};

	const handleSelectAll = (state: CheckedState) => {
		const checked = state === true;
		setSelectedMaterials(checked ? lineItems.map(getMaterialKey) : []);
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
								const key = getMaterialKey(row);

								return (
									<TableRow key={key}>
										<TableCell className='pl-8 font-semibold text-gray-900'>
											<Checkbox
												checked={selectedMaterials.includes(key)}
												onCheckedChange={() => handleMaterialSelect(key)}
												aria-label={`Select ${row.name ?? row.item_name}`}
											/>
										</TableCell>
										<TableCell className='pl-8 font-semibold text-gray-900'>
											{row.code ?? row.item_code ?? '-'}
										</TableCell>
										<TableCell className='pl-8 text-gray-900'>
											{row.name ?? row.item_name ?? '-'}
										</TableCell>
										<TableCell className='pl-8 text-gray-900'>
											{row.brand?.name ?? row.brand ?? '-'}
										</TableCell>
										<TableCell className='pl-8 text-gray-900'>{row.model ?? '-'}</TableCell>
										<TableCell className='pl-8 text-gray-900'>
											{row.required_qty ?? row.quantity ?? '-'}
										</TableCell>
										<TableCell className='pl-8 capitalize text-gray-900'>
											{row.uom?.name ?? row.uom ?? '-'}
										</TableCell>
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
