import { Label } from '@/components/ui/label';
import { Button } from '../ui';
import { CircleX, FileUp, Trash, Upload } from 'lucide-react';
import { useState, useRef } from 'react';

export default function InputFile({ handleInputFile, onUpload }: any) {
	const [fileName, setFileName] = useState<string>('');
	const [files, setFiles] = useState<FileList | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFiles = e.target.files;
		if (selectedFiles && selectedFiles.length > 0) {
			setFileName(selectedFiles.length > 1 ? `${selectedFiles.length} files selected` : selectedFiles[0].name);
			setFiles(selectedFiles);
		}
		handleInputFile(e);
	};

	const resetFile = () => {
		if (fileInputRef.current) {
			fileInputRef.current.value = '';
			setFileName('');
		}
	};

	return (
		<div className='flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-gray-100'>
			<div className='relative'>
				<Button variant='ghost' className='flex items-center gap-2 px-3 py-2 hover:bg-gray-200'>
					<FileUp className='h-5 w-5 text-primary' />
					<Label htmlFor='Document' className='flex cursor-pointer flex-col'>
						<span className='font-medium'>{fileName || 'Upload file'}</span>
						{fileName && <span className='text-xs text-muted-foreground'>Click to change</span>}
					</Label>
					<input
						id='Document'
						className='absolute inset-0 h-full w-full cursor-pointer opacity-0'
						type='file'
						multiple
						ref={fileInputRef}
						onChange={handleFileChange}
					/>
				</Button>
			</div>
			{files && onUpload && (
				<Button
					variant='default'
					size='sm'
					className='flex items-center gap-2 shadow-sm hover:shadow'
					onClick={() => {
						onUpload();
						resetFile();
					}}
				>
					<Upload className='h-4 w-4' />
					Upload
				</Button>
			)}

			{files && fileInputRef.current?.value && <CircleX className='h-5 w-5 text-primary' onClick={resetFile} />}
		</div>
	);
}
