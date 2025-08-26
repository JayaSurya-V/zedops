import { CheckBoxComponent } from '@/components/Document/CheckBoxComponent';
import FileIconComponent from '@/components/Document/FileIconComponent';
import { Star, TrashIcon, RefreshCcw, FileQuestion } from 'lucide-react';
import { useState } from 'react';
import Modal from '@/components/Document/Modal';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface FileItem {
	id: number;
	name: string;
	path: string;
	size: string;
	owner: string;
	is_favourite: boolean;
	updated_at: string;
	is_folder: boolean;
}

interface MainContentAreaProps {
	title: string;
	description: string;
	files: { data: FileItem[] };
	selectedIds: number[];
	handleRowSelect: (id: number, checked: boolean) => void;
	setSelectedIds: (ids: number[]) => void;
	onDelete?: () => void;
	onRestore?: () => void;
	showFavorite?: boolean;
	onFavorite?: (file: FileItem) => void;
	onFileClick?: (file: FileItem) => void;
}

const tableHead = ['Type', 'Name', 'Location', 'Size', 'Owner', 'Favorite', 'Last Modified'];

export default function SharedMainContentArea({
	title,
	description,
	files,
	selectedIds,
	handleRowSelect,
	setSelectedIds,
	onDelete,
	onRestore,
	showFavorite = true,
	onFavorite,
	onFileClick,
}: MainContentAreaProps) {
	const [isModalOpen, setIsModalOpen] = useState({
		enable: false,
		title: '',
		message: '',
	});

	const allIds = files.data.map((item: FileItem) => item.id);
	const isAllSelected = allIds.length !== 0 ? selectedIds.length === allIds.length : false;

	const handleSelectAll = (isChecked: boolean) => {
		if (isChecked) {
			setSelectedIds(allIds);
		} else {
			setSelectedIds([]);
		}
	};

	return (
		<div className='flex h-full flex-col bg-background'>
			<Modal
				title={isModalOpen.title}
				message={isModalOpen.message}
				isOpen={isModalOpen.enable}
				onClose={() => setIsModalOpen(prev => ({ ...prev, enable: false }))}
			/>

			{/* Header */}
			<div className='flex-none border-b p-4 sm:p-6'>
				<div className='flex items-center justify-between gap-4'>
					<div>
						<h1 className='text-2xl font-semibold tracking-tight'>{title}</h1>
						<p className='text-sm text-muted-foreground'>{description}</p>
					</div>

					{selectedIds?.length > 0 && (
						<div className='flex items-center gap-2'>
							{onRestore && (
								<Button onClick={onRestore} variant='secondary' size='sm'>
									<RefreshCcw className='mr-2 h-4 w-4' />
									Restore
								</Button>
							)}
							{onDelete && (
								<Button onClick={onDelete} variant='destructive' size='sm'>
									<TrashIcon className='mr-2 h-4 w-4' />
									Delete
								</Button>
							)}
						</div>
					)}
				</div>
			</div>

			{/* Content */}
			<div className='min-h-0 flex-1 p-4 sm:p-6'>
				{files.data.length === 0 ? (
					<Card className='flex h-full flex-col items-center justify-center border-dashed'>
						<FileQuestion className='mb-4 h-16 w-16 text-muted-foreground/50' />
						<div className='text-center'>
							<p className='text-sm text-muted-foreground'>No files found.</p>
						</div>
					</Card>
				) : (
					<Card className='h-full'>
						<ScrollArea className='h-full'>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className='w-[40px]'>
											<CheckBoxComponent
												checked={isAllSelected}
												handleRowSelect={(e: boolean) => handleSelectAll(e)}
												label={null}
											/>
										</TableHead>
										{tableHead.map(item => (
											<TableHead key={item}>{item}</TableHead>
										))}
									</TableRow>
								</TableHeader>
								<TableBody>
									{files.data.map((item: FileItem) => (
										<TableRow key={item.id}>
											<TableCell>
												<CheckBoxComponent
													label={null}
													checked={selectedIds?.includes(item.id)}
													handleRowSelect={(e: boolean) => handleRowSelect(item.id, e)}
												/>
											</TableCell>
											<TableCell>
												<FileIconComponent
													handleClick={() => onFileClick?.(item)}
													file={item}
												/>
											</TableCell>
											<TableCell className='font-medium'>{item.name}</TableCell>
											<TableCell className='text-muted-foreground'>{item.path}</TableCell>
											<TableCell className='text-muted-foreground'>{item.size}</TableCell>
											<TableCell className='text-muted-foreground'>{item.owner}</TableCell>
											<TableCell>
												{showFavorite && onFavorite && (
													<Button
														variant='ghost'
														size='icon'
														onClick={() => onFavorite(item)}
														className='h-8 w-8 p-0'
													>
														<Star
															className={cn(
																'h-4 w-4',
																item.is_favourite
																	? 'fill-yellow-400 text-yellow-400'
																	: 'text-muted-foreground'
															)}
														/>
													</Button>
												)}
											</TableCell>
											<TableCell className='text-muted-foreground'>{item.updated_at}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</ScrollArea>
					</Card>
				)}
			</div>
		</div>
	);
}
