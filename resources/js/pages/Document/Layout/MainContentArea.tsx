import { CheckBoxComponent } from '@/components/Document/CheckBoxComponent';
import DialogComponent from '@/components/Document/DialogComponent';
import FileIconComponent from '@/components/Document/FileIconComponent';
import { FileUp, Share2Icon, Star, TrashIcon } from 'lucide-react';
import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import Modal from '@/components/Document/Modal';
import axios from 'axios';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

const tableHead = ['Type', 'Name', 'Location', 'Size', 'Owner', 'Favorite', 'Last Modified'];

interface WorkSpace {
	files: { data: FileItem[] };
	folder?: { data: { id: number } } | null;
	openFolder?: (file: FileItem) => void;
	selectedIds: number[];
	handleRowSelect: (id: number, checked: boolean) => void;
	setSelectedIds: (ids: number[]) => void;
}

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

interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

export default function MainContentArea({
	files,
	folder,
	openFolder,
	selectedIds,
	handleRowSelect,
	setSelectedIds,
}: WorkSpace) {
	const { auth }: { auth: Auth } = usePage().props as unknown as { auth: Auth };
	const [folderName, setFolderName] = useState('');
	const [dragOver, setDragOver] = useState(false);
	const [email, setEmail] = useState('');
	const [isModalOpen, setIsModalOpen] = useState({
		enable: false,
		title: '',
		message: '',
	});

	const handleCreateFolder = () => {
		const values = {
			name: folderName,
			parent_id: folder?.data?.id || null,
		};
		router.post('/document/create-folder', values, {
			onError: errors => {
				setIsModalOpen({
					enable: true,
					title: 'Error',
					message: errors.name,
				});
			},
		});
	};

	const allIds = files.data.map((item: FileItem) => item.id);
	const isAllSelected = allIds.length !== 0 ? selectedIds.length === allIds.length : false;

	const handleSelectAll = (isChecked: boolean) => {
		if (isChecked) {
			setSelectedIds(allIds);
		} else {
			setSelectedIds([]);
		}
	};

	const handleDownload = async () => {
		try {
			const values = {
				all: isAllSelected ? 1 : 0,
				ids: selectedIds,
				parent_id: folder?.data?.id || null,
			};
			const response = await axios.post('/document/download', values);

			if (response?.data?.url && response?.data?.filename) {
				const { url, filename } = response.data;
				const a = document.createElement('a');
				a.download = filename;
				a.href = url;
				a.click();
			}
		} catch (error) {
			console.error('Error downloading file:', error);
			setIsModalOpen({
				enable: true,
				title: 'Error',
				message: 'Failed to download files. Please try again.',
			});
		}
	};

	const handleDeleted = () => {
		const values = {
			all: isAllSelected ? 1 : 0,
			ids: selectedIds,
			parent_id: folder?.data?.id || null,
		};
		router.post('/document/file-delete', values, {
			onSuccess: () => {
				setIsModalOpen({
					enable: true,
					title: 'Success',
					message: `${values.ids.length} files moved to trash Successfully`,
				});
				setSelectedIds([]);
			},
		});
	};

	const uploadFile = (files: File[]) => {
		router.post(
			'/document/file',
			{
				files,
				parent_id: folder?.data?.id || null,
				relative_paths: [...files].map(f => f.webkitRelativePath),
			},
			{
				onError: errors => {
					let message: string | React.ReactNode;
					if (Object.keys(errors).length > 0) {
						message = Object.keys(errors).map((key, index) => (
							<li className='list-none' key={index}>
								{errors[key]}
							</li>
						));
					} else {
						message = 'Error during file upload. Please try again later.';
					}
					setIsModalOpen({
						enable: true,
						title: 'Error',
						message: message as string,
					});
				},
				onSuccess: () => {
					setIsModalOpen({
						enable: true,
						title: 'Success',
						message: 'Files uploaded successfully',
					});
				},
			}
		);
	};

	const handleOnDrop = (e: React.DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		const files = e.dataTransfer.files;
		if (!files.length) return;
		uploadFile(Array.from(files));
		setDragOver(false);
	};

	const handleOnDragOver = (e: React.DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		setDragOver(true);
	};

	const handleOnDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		setDragOver(false);
	};

	const handleAddRemoveFavorite = (file: FileItem) => {
		router.post(
			'/document/add-to-favourites',
			{
				id: file?.id,
			},
			{
				onSuccess: () => {
					file.is_favourite = !file.is_favourite;
				},
			}
		);
	};

	const handleShareEmail = () => {
		const values = {
			all: isAllSelected ? 1 : 0,
			ids: selectedIds,
			parent_id: folder?.data?.id || null,
			email: email,
		};
		router.post('/document/file-share', values, {
			onSuccess: () => {
				setIsModalOpen({
					enable: true,
					title: 'Success',
					message: 'Files shared successfully',
				});
				setEmail('');
			},
			onError: errors => {
				setIsModalOpen({
					enable: true,
					title: 'Error',
					message: errors.email || 'Failed to share files',
				});
			},
		});
	};

	return (
		<div
			className={cn(
				'flex h-full flex-col bg-background',
				dragOver && 'border-2 border-dashed border-primary/20 bg-primary/5'
			)}
			onDrop={handleOnDrop}
			onDragOver={handleOnDragOver}
			onDragLeave={handleOnDragLeave}
		>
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
						<h1 className='text-2xl font-semibold tracking-tight'>My Drive</h1>
						<p className='text-sm text-muted-foreground'>Manage your files and folders</p>
					</div>

					{!auth.user.permissions.includes('documents.read-only') && (
						<div className='flex items-center gap-2 sm:gap-4'>
							{selectedIds?.length > 0 && (
								<div className='flex items-center gap-2'>
									<Button onClick={handleDownload} variant='secondary' size='sm'>
										<FileUp className='mr-2 h-4 w-4' />
										Download
									</Button>
									<Button onClick={() => handleDeleted()} variant='destructive' size='sm'>
										<TrashIcon className='mr-2 h-4 w-4' />
										Delete
									</Button>
									<DialogComponent
										setFolderName={setEmail}
										folderName={email}
										handleCreateFolder={handleShareEmail}
										name={<Share2Icon className='h-4 w-4' />}
										description='Share files with others'
										label='Email address'
										btnText='Share'
									/>
								</div>
							)}
							<DialogComponent
								setFolderName={setFolderName}
								folderName={folderName}
								handleCreateFolder={handleCreateFolder}
								name='New Folder'
								description='Create a new folder'
								label='Folder name'
								btnText='Create'
							/>
						</div>
					)}
				</div>
			</div>

			{/* Content */}
			<div className='min-h-0 flex-1 p-4 sm:p-6'>
				{dragOver ? (
					<Card className='flex h-full items-center justify-center border-2 border-dashed'>
						<div className='text-center'>
							<p className='text-sm text-muted-foreground'>Drop files here to upload</p>
						</div>
					</Card>
				) : files.data.length === 0 ? (
					<Card className='flex h-full items-center justify-center border-dashed'>
						<div className='text-center'>
							<p className='text-sm text-muted-foreground'>
								No files found. Drop files here to upload or create a new folder.
							</p>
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
													handleClick={() => openFolder && openFolder(item)}
													file={item}
												/>
											</TableCell>
											<TableCell className='font-medium'>{item.name}</TableCell>
											<TableCell className='text-muted-foreground'>{item.path}</TableCell>
											<TableCell className='text-muted-foreground'>{item.size}</TableCell>
											<TableCell className='text-muted-foreground'>{item.owner}</TableCell>
											<TableCell>
												<Button
													variant='ghost'
													size='icon'
													onClick={() => handleAddRemoveFavorite(item)}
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
