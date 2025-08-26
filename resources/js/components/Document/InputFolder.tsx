import { Folder } from 'lucide-react';
import { useRef } from 'react';

interface InputFolderProps extends React.InputHTMLAttributes<HTMLInputElement> {
	webkitdirectory?: string;
	directory?: string;
	handleInputFolder?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function InputFolder({ handleInputFolder, ...props }: InputFolderProps) {
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	const triggerFileInput = () => {
		if (fileInputRef.current) {
			fileInputRef.current.click();
		}
	};

	return (
		<>
			<div className='space-x-2'>
				<input
					type='file'
					ref={fileInputRef}
					onChange={handleInputFolder}
					webkitdirectory='true'
					directory='true'
					multiple
					className='hidden'
					{...props} // Spread any additional props
				/>
				<button
					onClick={triggerFileInput}
					className='group flex items-center rounded-lg px-4 py-2.5 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-indigo-600 hover:text-white'
				>
					<Folder className='mr-2' />
					Upload Folder
				</button>
			</div>
		</>
	);
}
