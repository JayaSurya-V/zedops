import React from 'react';
import { FolderIcon } from '@heroicons/react/24/solid';
import { CreateEditNewFolderWL } from '@/components/A_daily-logs/attachments/CreateEditNewFolderWL';

interface FileItem {
	id: number;
	name: string;
}

interface FolderItem {
	id: number;
	name: string;
	files: FileItem[];
	folder_type: string;
}

interface FolderListProps {
	folders: FolderItem[];
	selectedFolder: FolderItem | null;
	setSelectedFolder: (folder: FolderItem | null) => void;
	createFolder: (parentFolder: FolderItem | null, folderName: string) => void;
}

export const AttachmentFolderListWL: React.FC<FolderListProps> = ({
	folders,
	selectedFolder,
	setSelectedFolder,
	createFolder,
}) => {
	return (
		<div className='w-1/4 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'>
			<div className='px-5 py-4'>
				<h3 className='flex text-base/7 font-semibold text-gray-900'>
					<FolderIcon className='mr-3 mt-1 h-5 w-5' />
					Attachments
					<div className='ml-auto'>
						{/* <CreateEditNewFolderWL isCreate={true} onClick={folderName => createFolder(null, folderName)} /> */}
					</div>
				</h3>
			</div>

			<div className='space-y-0.5 px-3'>
				{folders.map(folder => (
					<FolderItemComponent
						key={folder.id}
						folder={folder}
						selectedFolder={selectedFolder}
						setSelectedFolder={setSelectedFolder}
						createFolder={createFolder}
					/>
				))}
			</div>
		</div>
	);
};

interface FolderItemComponentProps {
	folder: FolderItem;
	selectedFolder: FolderItem | null;
	setSelectedFolder: (folder: FolderItem) => void;
	createFolder: (parentFolder: FolderItem, folderName: string) => void;
}

const FolderItemComponent: React.FC<FolderItemComponentProps> = ({
	folder,
	selectedFolder,
	setSelectedFolder,
	createFolder,
}) => {
	return (
		<div className='rounded-md'>
			<div
				className={`flex cursor-pointer items-center rounded-md p-2 text-sm transition-all ${selectedFolder?.id === folder.id ? 'bg-gray-100' : 'hover:bg-gray-100'}`}
				onClick={() => setSelectedFolder(folder)}
			>
				<FolderIcon className='mr-2 h-4 w-4 text-gray-500' />
				{folder.name}
				{/* <div className='ml-auto'>
					<CreateEditNewFolderWL isCreate={true} onClick={folderName => createFolder(folder, folderName)} />
				</div> */}
			</div>

			{/* Subfolders */}
			{/* {folder.subfolders.length > 0 && (
				<div className='ml-6 mt-2'>
					{folder.subfolders.map(subfolder => (
						<FolderItemComponent
							key={subfolder.id}
							folder={subfolder}
							selectedFolder={selectedFolder}
							setSelectedFolder={setSelectedFolder}
							createFolder={createFolder}
						/>
					))}
				</div>
			)} */}
		</div>
	);
};
