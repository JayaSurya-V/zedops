import { useState } from 'react';
import { Head } from '@inertiajs/react';
import MainContentArea from './MainContentArea';
import { router } from '@inertiajs/react';
import Layout from '../Layout';
import _app from '@/pages/_app';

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

interface Props {
	files: {
		data: FileItem[];
	};
}

function Recent({ files }: Props) {
	const [selectedIds, setSelectedIds] = useState<number[]>([]);

	const handleRowSelect = (id: number, checked: boolean) => {
		if (checked) {
			setSelectedIds(prev => [...prev, id]);
		} else {
			setSelectedIds(prev => prev.filter(item => item !== id));
		}
	};

	const handleFavorite = (file: FileItem) => {
		router.post('/document/toggle-favourite', {
			id: file.id,
			is_favourite: !file.is_favourite,
		});
	};

	const handleFileClick = (file: FileItem) => {
		if (file.is_folder) {
			router.visit(`/document?folder=${file.id}`);
		} else {
			// Handle file preview or download
			router.get(`/document/download/${file.id}`);
		}
	};

	return (
		<>
        <Layout>
			<Head title="Recent Files" />
			<MainContentArea
				files={files}
				selectedIds={selectedIds}
				handleRowSelect={handleRowSelect}
				setSelectedIds={setSelectedIds}
				onFavorite={handleFavorite}
				onFileClick={handleFileClick}
			/>
            </Layout>
		</>
	);
}

Recent.layout = (page: React.ReactNode) => <_app>{page}</_app>;

export default Recent; 