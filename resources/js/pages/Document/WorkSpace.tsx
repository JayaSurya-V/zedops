import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckBoxComponent } from '@/components/Document/CheckBoxComponent';
import { File } from 'lucide-react';

interface FileItem {
	id: number;
	name: string;
	is_folder: boolean;
	size?: string;
	created_at: string;
	owner: string;
}

interface WorkSpaceProps {
	files: { data: FileItem[] };
	openFolder?: (item: FileItem) => void;
	selectedIds: number[];
	handleRowSelect: (id: number, checked: boolean) => void;
}

export default function WorkSpace({ files, openFolder = () => {}, selectedIds, handleRowSelect }: WorkSpaceProps) {
	return (
		<>
			<div className='grid grid-cols-4 gap-4'>
				{files.data.map((item: FileItem, index: number) => (
					<Card key={index} className='transition hover:shadow-lg'>
						<CheckBoxComponent
							label={null}
							checked={selectedIds.includes(item.id)}
							handleRowSelect={(e: boolean) => handleRowSelect(item.id, e)}
						/>
						<div onClick={() => openFolder && openFolder(item)}>
							<CardHeader className='flex items-center justify-center p-4'>
								<File className='h-12 w-12 text-gray-400' />
							</CardHeader>
							<CardContent className='text-center'>
								<CardTitle className='text-sm font-medium text-gray-800'>
									{item.name} {item.is_folder && 'folder'}
								</CardTitle>
								<p className='text-xs text-gray-500'>{!item.is_folder && item.size}</p>
								<p className='text-xs text-gray-500'>{item.created_at}</p>
								<p className='text-xs text-gray-500'>created by: {item.owner}</p>
							</CardContent>
						</div>
					</Card>
				))}
			</div>
		</>
	);
}
