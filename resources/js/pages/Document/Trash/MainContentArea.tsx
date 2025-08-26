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
	selectedIds: number[];
	handleRowSelect: (id: number, checked: boolean) => void;
	setSelectedIds: (ids: number[]) => void;
}

export default function MainContentArea({ files, selectedIds, handleRowSelect, setSelectedIds }: WorkSpace) {
	const [isModalOpen, setIsModalOpen] = useState({
		enable: false,
		title: '',
		message: '',
	});

	const handleRestore = () => {
		const values = {
			ids: selectedIds,
		};
		router.post('/document/restore', values, {
			onSuccess: () => {
				setIsModalOpen({
					enable: true,
					title: 'Success',
					message: `${values.ids.length} files restored successfully`,
				});
				setSelectedIds([]);
			},
		});
	};

	const handleDeletePermanent = () => {
		const values = {
			ids: selectedIds,
		};
		router.post('/document/permanent-delete', values, {
			onSuccess: () => {
				setIsModalOpen({
					enable: true,
					title: 'Success',
					message: `${values.ids.length} files deleted permanently`,
				});
				setSelectedIds([]);
			},
		});
	};

	return (
		<SharedMainContentArea
			title="Trash"
			description="Files and folders that have been moved to trash"
			files={files}
			selectedIds={selectedIds}
			handleRowSelect={handleRowSelect}
			setSelectedIds={setSelectedIds}
			onDelete={handleDeletePermanent}
			onRestore={handleRestore}
			showFavorite={false}
		/>
	);
}
