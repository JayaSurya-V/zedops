import { File, FileArchive, FileAudio, FileText, FileVideo, Folder, Image, Sheet } from 'lucide-react';
import { isAudio, isExcel, isImage, isPDF, isText, isVideo, isWord, isZip } from '@/helper/file-helper';

export default function FileIconComponent({ file, handleClick }: any) {
	return (
		<>
			{isWord(file) && <File />}
			{file.is_folder ? <Folder onClick={handleClick} /> : null}
			{isImage(file) && <Image />}
			{isPDF(file) && <FileText />}
			{isText(file) && <FileText />}
			{isExcel(file) && <Sheet />}
			{isVideo(file) && <FileVideo />}
			{isAudio(file) && <FileAudio />}
			{isZip(file) && <FileArchive />}
		</>
	);
}
