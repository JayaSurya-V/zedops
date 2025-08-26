import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../Layout';
import MainContentArea from './MainContentArea';
import _app from '@/pages/_app';

export default function Document() {
	const { files }: any = usePage().props;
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
				selectedIds={selectedIds}
				setSelectedIds={setSelectedIds}
				handleRowSelect={handleRowSelect}
			/>
		</Layout>
	);
}

Document.layout = (page: React.ReactNode) => <_app>{page}</_app>;