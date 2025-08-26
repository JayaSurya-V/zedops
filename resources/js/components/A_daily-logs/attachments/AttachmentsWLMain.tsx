import React, { useEffect, useState } from 'react';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Link, usePage } from '@inertiajs/react';
import { AttachmentFolderListWL } from '@/components/A_daily-logs/attachments/AttachmentFolderListWL';
import { AttachmentFileListWL } from '@/components/A_daily-logs/attachments/AttachmentFileListWL';
import axios from 'axios';
import { Project } from '@/interface/projectmanagement.interface';

interface FileItem {
	id: number;
	name: string;
	url?: string;
}

interface FolderItem {
	id: number;
	name: string;
	folder_type: string;
	files: FileItem[];
}

export default function AttachmentsWLMain() {
	const [folders, setFolders] = useState<FolderItem[]>([
		{
			id: 1,
			name: 'Work Logs',
			folder_type: 'WORK_LOGS',
			files: [],
		},
		{
			id: 2,
			name: 'Materials',
			folder_type: 'MATERIALS',
			files: [],
		},
		{
			id: 3,
			name: 'Equipments',
			folder_type: 'EQUIPMENTS',
			files: [],
		},
		{
			id: 4,
			name: 'Survey',
			folder_type: 'SURVEY',
			files: [],
		},
	]);
	interface PageProps {
		project: Project;
		dailyLogDetails: any;
	}
	const [selectedFolder, setSelectedFolder] = useState<FolderItem | null>(null);
	const { project, dailyLogDetails } = usePage().props as unknown as PageProps;
	const [refresh, setRefresh] = useState<boolean>(false);

	const createFolder = (parentFolder: FolderItem | null = null, folderName: string) => {
		if (folderName.trim() === '') return;
		const newFolder: FolderItem = {
			id: Date.now(),
			name: folderName,
			folder_type: 'WORK_LOGS',
			files: [],
		};

		setFolders(prevFolders => [...prevFolders, newFolder]);
	};
	// Load attachments when folder is selected
	useEffect(() => {
		const fetchAttachments = async () => {
			if (!selectedFolder || !project?.id || !dailyLogDetails?.id) return;
			try {
				const response = await axios.get(
					`/project-management/${project.id}/daily-logs/${dailyLogDetails.id}/attachments?folder_type=${selectedFolder.folder_type}`
				);

				if (response.data?.attachments) {
					const updatedFiles = response.data.attachments.map((attachment: any) => ({
						id: attachment?.id,
						name: attachment?.file_name,
						url: attachment?.file_path,
						user: attachment?.user?.name,
						size: attachment?.size,
						file_exist: attachment?.file_exist,
					}));

					// Update the selected folder with fetched files
					setSelectedFolder(prev => ({
						...prev!,
						files: updatedFiles,
					}));

					// Also update the folder in the folders list
					setFolders(prevFolders =>
						prevFolders.map(folder =>
							folder.folder_type === selectedFolder.folder_type ? { ...folder, files: updatedFiles } : folder
						)
					);
				}
			} catch (error) {
				console.error('Error fetching attachments:', error);
			}
		};

		fetchAttachments();
	}, [selectedFolder?.folder_type, refresh]);

	return (
		<div className='flex h-full gap-4 rounded-lg bg-gray-50 px-3'>
			<AttachmentFolderListWL
				folders={folders}
				selectedFolder={selectedFolder}
				setSelectedFolder={setSelectedFolder}
				createFolder={createFolder}
			/>

			<div className='flex-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
				<div className='px-6 py-4'>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem>
								<BreadcrumbLink>
									<Link href='/'>Attachments</Link>
								</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							{selectedFolder && (
								<BreadcrumbItem>
									<BreadcrumbLink>
										<BreadcrumbPage>{selectedFolder?.name}</BreadcrumbPage>
									</BreadcrumbLink>
								</BreadcrumbItem>
							)}
						</BreadcrumbList>
					</Breadcrumb>
				</div>

				<AttachmentFileListWL setRefresh={setRefresh} selectedFolder={selectedFolder} />
			</div>
		</div>
	);
}
