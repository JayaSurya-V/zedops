import React from 'react';
import { File, Upload, DownloadIcon, Pause, CircleStop, Trash2, Loader2 } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import EquipmentItemUsedWLLogForm from '@/components/A_daily-logs/equipments/EquipmentItemUsedWLLogForm';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import TimeCardFormFields from '@/components/A_people-management/time-card/TimeCardFormFields';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { router, usePage } from '@inertiajs/react';
import { DailyLog, Project } from '@/interface/projectmanagement.interface';
import { Toast } from '@/utils/toast';
import { Checkbox } from '@/components/ui/checkbox';
import axios from 'axios';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { TrashIcon } from '@heroicons/react/24/solid';

interface FileItem {
	id?: number;
	name: string;
	url?: string;
	user?: string;
	size?: number;
	file_exist?: boolean;
}

interface FolderItem {
	id: number;
	name: string;
	files: FileItem[];
	folder_type: string;
}

interface FileListProps {
	selectedFolder: FolderItem | null;
	setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
}

interface PageProps {
	project: Project;
	dailyLogDetails: any;
}

export const AttachmentFileListWL: React.FC<FileListProps> = ({ selectedFolder, setRefresh }) => {
	const { project, dailyLogDetails } = usePage().props as unknown as PageProps;
	const [open, setOpen] = React.useState(false);
	const [editFile, setEditFile] = React.useState<FileItem | null>(null);
	const [attachments, setAttachments] = React.useState<File[]>([]);
	const [selectedFiles, setSelectedFiles] = React.useState<string[]>([]);
	const [isUploading, setIsUploading] = React.useState(false);
	const [isDeleting, setIsDeleting] = React.useState(false);
	const [isUpdating, setIsUpdating] = React.useState(false);
	const fileInputRef = React.useRef<HTMLInputElement>(null);
	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			setAttachments(Array.from(e.target.files));
		}
	};
	const handleUpload = () => {
		if (!project?.id || !dailyLogDetails?.id || !attachments.length) return;
		setIsUploading(true);
		const formDataToSend = new FormData();
		attachments.forEach((file, index) => {
			formDataToSend.append(`attachments[${index}]`, file);
		});
		formDataToSend.append('folder_type', selectedFolder?.folder_type || '');
		router.post(
			`/project-management/${project?.id}/daily-logs/${dailyLogDetails?.id}/attachments`,
			formDataToSend,
			{
				onSuccess: () => {
					Toast.success('Attachments uploaded successfully');
					setRefresh(prev => !prev);
					if (fileInputRef.current) {
						fileInputRef.current.value = '';
					}
					setAttachments([]);
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || 'Failed to upload attachments');
				},
				onFinish: () => {
					setIsUploading(false);
				},
			}
		);
	};
	const handleNameChange = () => {
		setIsUpdating(true);
		router.put(
			`/project-management/${project?.id}/daily-logs/${dailyLogDetails?.id}/attachments`,
			{ ...editFile },
			{
				onSuccess: () => {
					Toast.success('Attachment name updated successfully');
					setRefresh(prev => !prev);
					setOpen(false);
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || 'Failed to update attachment name');
				},
				onFinish: () => {
					setIsUpdating(false);
				},
			}
		);
	};
	const handleFileSelection = (fileId: string) => {
		setSelectedFiles(prev => {
			if (prev.includes(fileId)) {
				return prev.filter(id => id !== fileId);
			} else {
				return [...prev, fileId];
			}
		});
	};
	const handleDeleteSelected = async () => {
		if (!selectedFiles.length) return;
		setIsDeleting(true);
		router.delete(
			`/project-management/${project?.id}/daily-logs/${dailyLogDetails?.id}/attachments?ids=${selectedFiles.join(',')}`,
			{
				onSuccess: () => {
					Toast.success('Files deleted successfully');
					setRefresh(prev => !prev);
					setSelectedFiles([]);
				},
				onError: error => {
					Toast.error(Object.values(error)[0] || 'Failed to delete files');
				},
				onFinish: () => {
					setIsDeleting(false);
				},
			}
		);
	};
	return (
		<div className='space-y-0.5 px-6'>
			{selectedFolder ? (
				<>
					<div className='mb-4 flex items-center justify-between'>
						<div className='flex items-center space-x-2'>
							<Input
								id='attachments'
								name='attachments'
								type='file'
								onChange={handleFileChange}
								multiple
								className={'rounded-md border border-gray-300' + (isUploading ? ' opacity-50' : '')}
								ref={fileInputRef}
								disabled={isUploading}
							/>
							<Button
								onClick={handleUpload}
								disabled={isUploading || attachments.length === 0}
								className={isUploading ? 'opacity-50' : ''}
							>
								{isUploading ? (
									<>
										<Loader2 className='mr-2 h-5 w-5 animate-spin text-white' /> Uploading...
									</>
								) : (
									<>
										<Upload className='mr-2 h-5 w-5 text-white' /> Upload
									</>
								)}
							</Button>
						</div>
						{selectedFiles.length > 0 && (
							<div className='flex space-x-2'>
								<Button
									variant='outline'
									onClick={() => setSelectedFiles([])}
									disabled={isDeleting}
									className={isDeleting ? 'opacity-50' : ''}
								>
									Cancel
								</Button>
								<Button
									variant='destructive'
									onClick={handleDeleteSelected}
									disabled={!selectedFiles.length || isDeleting}
									className={isDeleting ? 'opacity-50' : ''}
								>
									<TrashIcon className='mr-2 h-4 w-4' />
									{isDeleting ? 'Deleting...' : `Delete Selected (${selectedFiles.length})`}
								</Button>
							</div>
						)}
					</div>
					<div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3'>
						{selectedFolder?.files && selectedFolder.files.length !== 0 ? (
							selectedFolder.files.map(file => (
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<div
												key={file.id}
												className='cursor-pointer rounded-lg border border-gray-200 bg-gray-50 p-4 shadow-sm'
											>
												<div className='flex items-center'>
													<Checkbox
														checked={selectedFiles.includes(file.id?.toString() || '')}
														onCheckedChange={() =>
															handleFileSelection(file.id?.toString() || '')
														}
														className='mr-3 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary'
														disabled={file?.file_exist}
													/>
													<File
														className='mr-3 h-5 w-5 text-primary'
														onClick={() => {
															setEditFile(file);
															setOpen(!open);
														}}
													/>
													<span
														className='flex-1 truncate text-sm font-medium hover:underline'
														onClick={() => {
															setEditFile(file);
															setOpen(!open);
														}}
														title={file.name}
													>
														{file.name}
													</span>
													{file.url && (
														<a
															href={`/download-from-s3?key=${encodeURIComponent(file.url)}&name=${encodeURIComponent(file.name)}`}
															target='_blank'
															rel='noreferrer'
															download
															className='ml-auto'
														>
															<DownloadIcon className='h-4 w-4 text-gray-500 hover:text-primary' />
														</a>
													)}
												</div>
												<div className='flex items-center justify-around'>
													<div className='mt-2.5 text-xs font-normal leading-5 text-gray-500'>
														CreatedBy :{file?.user}
													</div>
													<div className='mt-2.5 text-xs font-normal leading-5 text-gray-500'>
														Size:{' '}
														{file?.size
															? (file.size / (1024 * 1024)).toFixed(2) + ' MB'
															: 'N/A'}
													</div>
												</div>
											</div>
										</TooltipTrigger>
										{file?.file_exist ? (
											<TooltipContent>
												<p className='text-sm lowercase'>
													This file is already attached to a {selectedFolder?.folder_type}
												</p>
											</TooltipContent>
										) : null}
									</Tooltip>
								</TooltipProvider>
							))
						) : (
							<div className='col-span-3 py-8 text-center text-gray-500'>
								No attachments found in this folder
							</div>
						)}
					</div>
				</>
			) : (
				<p className='text-center text-gray-500'>Select a folder to view files</p>
			)}

			<DrawerWrapperRight open={open} setOpen={setOpen} title={`View: ${'File Name'}`}>
				<div className='mt-5'>
					<form>
						<div className='mx-4 mt-4 rounded-lg bg-white shadow'>
							<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
								<div className='col-span-2'>
									<Label className='ml-1' htmlFor='fileName'>
										File Name
									</Label>
									<Input
										className={
											'mt-2 w-full rounded-lg border px-3 py-2 placeholder:text-gray-400' +
											(isUpdating ? ' opacity-50' : '')
										}
										type='text'
										onChange={e => setEditFile({ ...editFile, name: e?.target?.value || '' })}
										id='fileName'
										value={editFile?.name || ''}
										placeholder='Edit file name..'
										disabled={isUpdating}
									/>
								</div>
							</div>
						</div>
					</form>
				</div>

				<div className='fixed bottom-0 left-0 flex w-full gap-3 border-t bg-white p-4 shadow-lg'>
					<Button
						variant='secondary'
						className={isUpdating ? 'w-full opacity-50' : 'w-full'}
						disabled={isUpdating}
						onClick={() => setOpen(false)}
					>
						Cancel
					</Button>

					<Button
						variant='default'
						className={isUpdating ? 'w-full opacity-50' : 'w-full'}
						onClick={handleNameChange}
						disabled={isUpdating}
					>
						{isUpdating ? 'Saving...' : 'Save'}
					</Button>
				</div>
			</DrawerWrapperRight>
		</div>
	);
};
