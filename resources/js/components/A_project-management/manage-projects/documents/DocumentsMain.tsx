import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
	Search,
	File,
	FileText,
	Image as ImageIcon,
	FileSpreadsheet,
	MoreVertical,
	Download,
	Eye,
	Trash,
	FolderIcon,
	ChevronLeft,
	FileUp,
	TrashIcon,
	Share2Icon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { router, usePage } from '@inertiajs/react';
import { Project } from '@/interface/projectmanagement.interface';
import axios from 'axios';
import { CreateEditNewFolderWL } from '@/components/A_daily-logs/attachments/CreateEditNewFolderWL';
import { Toast } from '@/utils/toast';
import FileIconComponent from '@/components/Document/FileIconComponent';
import InputFile from '@/components/Document/InputFile';
import { CheckBoxComponent } from '@/components/Document/CheckBoxComponent';
import DialogComponent from '@/components/Document/DialogComponent';
import { Checkbox } from '@radix-ui/react-checkbox';

interface Document {
	id: string;
	name: string;
	type: string;
	size: string;
	uploadedBy: string;
	uploadDate: string;
	status: 'draft' | 'final' | 'archived';
}

const mockDocuments: Document[] = [
	{
		id: '1',
		name: 'Project Specifications.pdf',
		type: 'pdf',
		size: '2.4 MB',
		uploadedBy: 'Sarah K.',
		uploadDate: '2024-03-15',
		status: 'final',
	},
	{
		id: '2',
		name: 'Site Photos.jpg',
		type: 'image',
		size: '5.1 MB',
		uploadedBy: 'Mike R.',
		uploadDate: '2024-03-14',
		status: 'final',
	},
	{
		id: '3',
		name: 'Budget Estimates.xlsx',
		type: 'spreadsheet',
		size: '1.8 MB',
		uploadedBy: 'Anna M.',
		uploadDate: '2024-03-13',
		status: 'draft',
	},
	// Add more mock documents for scrolling demonstration
	{
		id: '4',
		name: 'Construction Timeline.pdf',
		type: 'pdf',
		size: '3.2 MB',
		uploadedBy: 'John D.',
		uploadDate: '2024-03-12',
		status: 'final',
	},
	{
		id: '5',
		name: 'Material List.xlsx',
		type: 'spreadsheet',
		size: '1.5 MB',
		uploadedBy: 'Emma S.',
		uploadDate: '2024-03-11',
		status: 'draft',
	},
	{
		id: '6',
		name: 'Progress Photos.jpg',
		type: 'image',
		size: '4.8 MB',
		uploadedBy: 'Mike R.',
		uploadDate: '2024-03-10',
		status: 'final',
	},
];
const getParentPath = (path: string): string => path.split('/').slice(0, -1).join('/');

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

export default function DocumentsMain() {
	const [searchQuery, setSearchQuery] = useState('');
	const [currentPath, setCurrentPath] = useState('');
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [attachments, setAttachments] = React.useState<File[]>([]);
	const [checked, setChecked] = useState(false);
	const { project } = usePage().props as unknown as {
		project: Project | null;
	};
	const [email, setEmail] = useState('');

	const [data, setData] = useState<{ files: any; folder: any }>({ files: [], folder: {} });

	const filteredDocuments = mockDocuments.filter(
		doc =>
			doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			doc.uploadedBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
			doc.status.toLowerCase().includes(searchQuery.toLowerCase())
	);

	const getProjectFiles = async (path: string, id?: number, isFolder?: boolean) => {
		try {
			if (!id) {
				id = project?.document_project_folder?.file?.created_by;
			}
			if (path === project?.document_project_folder?.file?.path) {
				setCurrentPath('');
			} else {
				setCurrentPath(path);
			}
			const response = await axios.get(
				`/document/project?path=${path}&created_by=${id}&is_folder=${isFolder ?? 0}`
			);
			setData(response.data);
			return;
		} catch (error) {
			console.error('Error fetching project files:', error);
		}
	};

	const uploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;
		setAttachments(Array.from(files || []));
	};

	const handleUpload = () => {
		const path = currentPath || project?.document_project_folder?.file?.path;
		router.post(
			`/document/file-project?path=${path}`,
			{
				files: attachments,
				parent_id: data?.folder.id || '0',
			},
			{
				onSuccess: () => {
					Toast.success('Files uploaded successfully');
					setAttachments([]);
				},
				onProgress: progress => {
					Toast.info('Uploading...');
				},
				onError: errors => {
					Toast.error(Object.values(errors)[0] || 'Failed to upload files');
				},
				onFinish: () => {
					if (currentPath === '') {
						getProjectFiles(project?.document_project_folder?.file?.path || '');
					} else {
						getProjectFiles(currentPath);
					}
				},
			}
		);
	};

	const handleCreateFolder = (folderName: string) => {
		const path = currentPath || project?.document_project_folder?.file?.path;
		const values = {
			name: folderName,
			parent_id: data?.folder?.id || null,
		};
		router.post(
			`/document/create-project-folder?path=${path}&created_by=${project?.document_project_folder?.file?.created_by}`,
			values,
			{
				onSuccess: () => {
					Toast.success('Folder created successfully');
				},
				onError: errors => {
					Toast.error(Object.values(errors)[0] || 'Failed to create folder');
				},
				onFinish: () => {
					if (currentPath === '') {
						getProjectFiles(project?.document_project_folder?.file?.path || '');
					} else {
						getProjectFiles(currentPath);
					}
				},
			}
		);
	};

	const handleDownload = async () => {
		try {
			Toast.info('Downloading...');
			const values = {
				all: isAllSelected ? 1 : 0,
				ids: selectedIds,
				parent_id: data?.folder?.id || null,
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
			Toast.error('Failed to download files');
		}
	};

	const handleDeleted = () => {
		const values = {
			all: isAllSelected ? 1 : 0,
			ids: selectedIds,
			parent_id: data?.folder?.id || null,
		};
		router.post('/document/project-file-delete', values, {
			onSuccess: () => {
				Toast.success('Files moved to trash successfully');
				setSelectedIds([]);
			},
			onError: error => {
				console.log(error);
			},
			onFinish: () => {
				if (currentPath === '') {
					getProjectFiles(project?.document_project_folder?.file?.path || '');
				} else {
					getProjectFiles(currentPath);
				}
			},
		});
	};

	const allIds = data.files.map((item: FileItem) => item.id);
	const isAllSelected = allIds.length !== 0 ? selectedIds.length === allIds.length : false;

	const handleRowSelect = (id: number, isChecked: boolean) => {
		setSelectedIds((prevSelected: number[]) => {
			if (isChecked) {
				return [...prevSelected, id];
			} else {
				return prevSelected.filter((selectedId: number) => selectedId !== id);
			}
		});
	};

	useEffect(() => {
		getProjectFiles(project?.document_project_folder?.file?.path || '');
	}, []);

	const handleSelectAll = (isChecked: boolean) => {
		if (isChecked) {
			setSelectedIds(allIds);
		} else {
			setSelectedIds([]);
		}
	};

	const handleShareEmail = () => {
		const values = {
			all: isAllSelected ? 1 : 0,
			ids: selectedIds,
			parent_id: data?.folder?.id || null,
			email: email,
		};
		router.post('/document/file-share', values, {
			onSuccess: () => {
				Toast.success('Files shared successfully');
				setEmail('');
			},
			onError: errors => {
				Toast.error(errors.email || 'Failed to share files');
			},
		});
	};

	const formatPath = (path: string): string => {
		try {
			const folderPath = project?.document_project_folder?.file?.path?.split('/');
			const folderName: string = folderPath?.[0] || '';
			const newPath = path?.replace(folderName, '').replace(/^-/, '');
			return newPath.replace(/-/g, ' ').replace(/([A-Z])/g, ' $1');
		} catch (error) {
			console.error('Error formatting path:', error);
			return path;
		}
	};

	return (
		<div className='mx-auto items-start justify-between gap-x-8 gap-y-4 bg-gray-100 px-6 py-3'>
			{/* Header Section */}
			<div className='mb-6 mt-1 pl-2 sm:items-center'>
				<div className='sm:flex-auto'>
					<h2 className='text-xl font-bold text-gray-900'>Project Documents</h2>
					<p className='mt-2 text-sm text-gray-700'>View and manage project files and documents</p>
				</div>
			</div>

			{/* Search Section */}
			<div className='relative mb-6 mt-1 pl-2'>
				<Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
				<Input
					placeholder='Search documents...'
					className='pl-9'
					value={searchQuery}
					onChange={e => setSearchQuery(e.target.value)}
				/>
			</div>

			{/* Documents List */}
			<Card className='h-[calc(100vh-250px)]'>
				<CardHeader>
					<div className='flex items-center justify-between'>
						<div className='flex items-center gap-2'>
							<CheckBoxComponent
								checked={isAllSelected}
								handleRowSelect={(e: boolean) => handleSelectAll(e)}
								label={null}
							/>
							{currentPath ? (
								<div className='flex items-center space-x-1'>
									<Button
										variant='ghost'
										size='icon'
										onClick={() => getProjectFiles(getParentPath(currentPath))}
										className='mr-2'
									>
										<ChevronLeft className='h-4 w-4' />
									</Button>
									<span className='text-sm'>
										{currentPath.split('/').map(formatPath).join(' / ')}
									</span>
								</div>
							) : (
								<CardTitle className='text-sm'>All Documents</CardTitle>
							)}
						</div>
						<div className='flex items-center space-x-3'>
							{selectedIds?.length === 0 && (
								<>
									<InputFile handleInputFile={uploadFile} onUpload={handleUpload} />
									<Button variant='outline' size='sm' className='flex items-center gap-2'>
										<FolderIcon className='h-4 w-4' />
										<CreateEditNewFolderWL
											isCreate={true}
											onClick={folderName => handleCreateFolder(folderName)}
										/>
									</Button>
								</>
							)}

							{selectedIds?.length > 0 && (
								<div className='inline-flex items-center gap-2'>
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
										label='Email'
										btnText='Share'
									/>
								</div>
							)}
						</div>
					</div>
				</CardHeader>
				<CardContent>
					<ScrollArea className='h-[calc(100vh-350px)]'>
						<div className='space-y-4'>
							{data?.files?.length > 0 ? (
								data.files.map((doc: any) => (
									<div
										key={doc.id}
										className='flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent/50'
									>
										<div className='flex items-center gap-4'>
											<CheckBoxComponent
												label={null}
												checked={selectedIds?.includes(doc.id)}
												handleRowSelect={(e: boolean) => {
													handleRowSelect(doc.id, e);
												}}
											/>
											<FileIconComponent
												handleClick={() =>
													getProjectFiles(doc.path, doc.created_by, doc.is_folder)
												}
												file={doc}
											/>
											<div>
												<div className='flex items-center gap-2 font-medium'>
													{doc.name}
													{/* <Badge variant='outline' className={`capitalize ${getStatusColor(doc.status)}`}>
														{doc.status}
													</Badge> */}
												</div>
												<div className='text-sm text-muted-foreground'>
													{doc.size} • Uploaded by {doc.owner} on {doc.created_at}
												</div>
											</div>
										</div>
										{/* <div className='flex items-center gap-2'>
											<Button variant='ghost' size='sm'>
												<Eye className='mr-2 h-4 w-4' />
												View
											</Button>
											<Button variant='ghost' size='sm'>
												<Download className='mr-2 h-4 w-4' />
												Download
											</Button>
											<DropdownMenu>
												<DropdownMenuTrigger asChild>
													<Button variant='ghost' size='icon'>
														<MoreVertical className='h-4 w-4' />
													</Button>
												</DropdownMenuTrigger>
												<DropdownMenuContent align='end'>
													<DropdownMenuItem>
														<Eye className='mr-2 h-4 w-4' />
														View Details
													</DropdownMenuItem>
													<DropdownMenuItem>
														<Download className='mr-2 h-4 w-4' />
														Download
													</DropdownMenuItem>
													<DropdownMenuItem className='text-red-600'>
														<Trash className='mr-2 h-4 w-4' />
														Delete
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</div> */}
									</div>
								))
							) : (
								<div className='flex flex-col items-center justify-center py-10 text-center'>
									<FileText className='mb-2 h-12 w-12 text-muted-foreground/60' />
									<h3 className='mb-1 text-lg font-medium'>No files added</h3>
									<p className='text-sm text-muted-foreground'>
										Upload files or create folders to get started
									</p>
								</div>
							)}
						</div>
					</ScrollArea>
				</CardContent>
			</Card>
		</div>
	);
}
