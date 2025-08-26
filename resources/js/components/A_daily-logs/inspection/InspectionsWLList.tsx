import { ShimmerRows } from '@/components/A_shared/Shimmer';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Inspection {
	id: number;
	name: string;
	description: string;
	inspection_type: string;
	created_at: string;
}

const TABLE_HEADERS: { key: keyof Inspection | 'actions'; label: string }[] = [
	{ key: 'id', label: 'ID' },
	{ key: 'name', label: 'Name' },
	{ key: 'description', label: 'Description' },
	{ key: 'inspection_type', label: 'Type' },
	{ key: 'created_at', label: 'Created At' },
];

export default function InspectionsWLList({
	inspections,
	isLoading,
}: {
	inspections: Inspection[];
	isLoading: boolean;
}) {
	return (
		<div className='border-t border-gray-200'>
			<Table className='table-fixed'>
				<TableHeader className='border-t border-gray-200 bg-gray-100'>
					<TableRow className='text-xs/6 font-bold uppercase'>
						{TABLE_HEADERS.map(header => (
							<TableHead className='pl-8 font-semibold text-gray-700' key={String(header.key)}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{isLoading ? (
						<ShimmerRows columnCount={TABLE_HEADERS.length} />
					) : inspections.length > 0 ? (
						inspections.map((inspection, index) => (
							<TableRow key={index}>
								<TableCell className='pl-8 text-gray-900'>{inspection.id}</TableCell>
								<TableCell className='pl-8 text-gray-900'>{inspection.name || '-'}</TableCell>
								<TableCell className='pl-8 text-gray-900'>{inspection.description || '-'}</TableCell>
								<TableCell className='pl-8 text-gray-900'>
									{inspection.inspection_type || '-'}
								</TableCell>
								<TableCell className='pl-8 text-gray-900'>{inspection.created_at || '-'}</TableCell>
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={TABLE_HEADERS.length} className='h-24 text-center'>
								No records found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
