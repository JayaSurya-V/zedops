import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../Layout';
import MainContentArea from './MainContentArea';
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
export default function SharedWithMe() {
	const { files, folder }: { files: { data: FileItem[] }; folder: { data: { id: number } } | null } = usePage()
		.props as unknown as { files: { data: FileItem[] }; folder: { data: { id: number } } | null };
	const [selectedIds, setSelectedIds] = useState<number[]>([]);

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
				selectedIds={selectedIds}
				setSelectedIds={setSelectedIds}
				handleRowSelect={handleRowSelect}
			/>
		</Layout>
	);
}

SharedWithMe.layout = (page: React.ReactNode) => <_app>{page}</_app>;