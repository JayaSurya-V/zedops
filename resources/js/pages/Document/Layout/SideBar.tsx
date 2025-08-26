import InputFolder from '@/components/Document/InputFolder';
import { Button } from '@/components/ui';
import DialogComponent from '@/components/Document/DialogComponent';
import InputFile from '@/components/Document/InputFile';
import MenuOption from '@/components/Document/MenuOption';
import { File } from 'lucide-react';

interface SideBarProps {
	handleInputFolder?: (e: React.ChangeEvent<HTMLInputElement>) => void;
	setFolderName: (e: React.ChangeEvent<HTMLInputElement>) => void;
	folderName: string;
	handleCreateFolder: () => void;
	handleInputFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
	MenuOptionList: { icon: React.ReactNode; text: string; href: string }[];
}
export default function SideBar({
	handleInputFolder,
	setFolderName,
	folderName,
	handleCreateFolder,
	handleInputFile,
	MenuOptionList,
}: SideBarProps) {
	return (
		<>
			<aside className='flex w-64 flex-col bg-white shadow-md'>
				<div className='flex h-16 items-center justify-center border-b border-gray-200'>
					<h1 className='text-lg font-semibold'>Drive</h1>
				</div>
				<nav className='flex-1 space-y-4 p-4'>
					<InputFolder handleInputFolder={handleInputFolder} />
					<Button variant={'ghost'} className='flex items-center space-x-2'>
						<File className='h-5 w-5' />
						<DialogComponent
							setFolderName={setFolderName}
							folderName={folderName}
							handleCreateFolder={handleCreateFolder}
						/>
					</Button>
					<InputFile handleInputFile={handleInputFile} />

					{MenuOptionList.map((item: { icon: React.ReactNode; text: string; href: string }, index: number) => (
						<div key={index}>
							<MenuOption Icon={item.icon} text={item.text} href={item.href} />
						</div>
					))}
				</nav>
			</aside>
		</>
	);
}
