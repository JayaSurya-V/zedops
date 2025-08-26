import { router, usePage } from '@inertiajs/react';
import Layout from './Layout';
import { useState } from 'react';
import MainContentArea from './Layout/MainContentArea';
import _app from '@/pages/_app';

interface FileItem {
	id: number;
	name: string;
	path: string;
	size: string;
	owner: string;
	is_folder: boolean;
	is_favourite: boolean;
	updated_at: string;
}

interface PageProps {
	files: { data: FileItem[] };
	folder: { data: { id: number } } | null;
}

export default function Document() {
	const { files, folder } = usePage().props as unknown as PageProps;
	const [selectedIds, setSelectedIds] = useState<number[]>([]);

	const openFolder = (file: FileItem) => {
		if (!file.is_folder) {
			return;
		}

		// Use the router to navigate
		router.visit(route('myFiles', { folder: file.path }));
	};

	const handleRowSelect = (id: number, isChecked: boolean) => {
		setSelectedIds((prevSelected: number[]) => {
			if (isChecked) {
				return [...prevSelected, id];
			} else {
				return prevSelected.filter((selectedId: number) => selectedId !== id);
			}
		});
	};

	return (
		<Layout>
			<MainContentArea
				files={files}
				folder={folder}
				openFolder={openFolder}
				selectedIds={selectedIds}
				setSelectedIds={setSelectedIds}
				handleRowSelect={handleRowSelect}
			/>
		</Layout>
	);
}

Document.layout = (page: React.ReactNode) => <_app>{page}</_app>;
