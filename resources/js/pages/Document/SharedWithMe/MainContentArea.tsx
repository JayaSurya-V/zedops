import { useState } from 'react';
import { router } from '@inertiajs/react';
import SharedMainContentArea from '../Layout/SharedMainContentArea';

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

interface WorkSpace {
	files: { data: FileItem[] };
	folder: { data: { id: number } } | null;
	selectedIds: number[];
	handleRowSelect: (id: number, checked: boolean) => void;
	setSelectedIds: (ids: number[]) => void;
}

export default function MainContentArea({ files, folder, selectedIds, handleRowSelect, setSelectedIds }: WorkSpace) {
	const [isModalOpen, setIsModalOpen] = useState({
		enable: false,
		title: '',
		message: '',
	});

	const handleDelete = () => {
		const values = {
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

	return (
		<SharedMainContentArea
			title="Shared with me"
			description="Files and folders that have been shared with you"
			files={files}
			selectedIds={selectedIds}
			handleRowSelect={handleRowSelect}
			setSelectedIds={setSelectedIds}
			onDelete={handleDelete}
			showFavorite={false}
		/>
	);
}
