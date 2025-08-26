import { useState, useCallback } from 'react';
import { router, usePage } from '@inertiajs/react';
import { useDropzone } from 'react-dropzone';
import Modal from '@/components/Document/Modal';
import SideNavigationBar from './SideNavigationBar';

export default function Layout({ children }: { children: React.ReactNode }) {
	const [isModalOpen, setIsModalOpen] = useState({
		enable: false,
		title: '',
		message: '',
	});
	const { folder }: { folder: { data: { id: number } } | null } = usePage().props as unknown as {
		folder: { data: { id: number } } | null;
	};

	const handleInputFile = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;

		console.log('==this is file===', {
			files,
			parent_id: folder?.data?.id || null,
		});

		router.post(
			'/document/file',
			{
				files: files ? Array.from(files) : null,
				parent_id: folder?.data?.id || null,
			},
			{
				onError: errors => {
					let message: string | React.ReactNode;

					if (Object.keys(errors).length > 0) {
						message = Object.keys(errors).map((key, index) => (
							<li className='list-none' key={index}>
								{errors[key]}
							</li>
						));
					} else {
						message = 'Error during file upload. Please try again later.';
					}

					setIsModalOpen({
						title: 'Error',
						enable: true,
						message: message as string,
					});
				},
			}
		);
	};

	const handleInputFolder = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;

		console.log('===this is upload folder==', {
			files,
			parent_id: folder?.data?.id || null,
			relative_paths: files ? Array.from(files).map(f => f.webkitRelativePath) : [],
		});
		router.post(
			'/document/file',
			{
				files: files ? Array.from(files) : null,
				parent_id: folder?.data?.id || null,
				relative_paths: files ? Array.from(files).map(f => f.webkitRelativePath) : [],
			},
			{
				onError: errors => {
					console.log('===117===', errors);
				},
			}
		);
	};

	const onDrop = useCallback((acceptedFiles: File[]) => {}, []);
	const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

	return (
		<div className='flex h-[calc(100vh-100px)] overflow-hidden'>
			<Modal
				title={isModalOpen.title}
				message={isModalOpen.message}
				isOpen={isModalOpen.enable}
				onClose={() =>
					setIsModalOpen(prev => ({
						...prev,
						enable: false,
					}))
				}
			/>
			<SideNavigationBar handleInputFolder={handleInputFolder} handleInputFile={handleInputFile} />
			<div className='flex-1 overflow-hidden'>{children}</div>
		</div>
	);
}
