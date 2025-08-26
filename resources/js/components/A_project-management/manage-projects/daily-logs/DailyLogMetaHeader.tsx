import { ChevronLeft, SquareMinus } from 'lucide-react';
import { UserIcon } from '@heroicons/react/24/solid';
import { DownloadIcon, ShareIcon } from 'lucide-react';
import { Button } from '@/components/ui';

interface Props {
	projectId: number | string;
	isOpen: boolean;
	setIsOpen: (b: boolean) => void;
	onBack: () => void;
	createdAt?: string;
	creatorName?: string;
	selectedMenuName: string;
	enableSaveAll: boolean;
	isReadOnly: boolean;
	loadingLogId: boolean;
	onSave: () => void;
	onExport: () => void;
}

const formatDate = (dateString?: string) => {
	if (!dateString) return '';
	const date = new Date(dateString);
	return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
};

const formatTime = (dateString?: string) => {
	if (!dateString) return '';
	const date = new Date(dateString);
	return new Intl.DateTimeFormat('en-US', {
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		hour12: true,
	}).format(date);
};

export default function DailyLogMetaHeader({
											   projectId,
											   isOpen,
											   setIsOpen,
											   onBack,
											   createdAt,
											   creatorName,
											   selectedMenuName,
											   enableSaveAll,
											   isReadOnly,
											   loadingLogId,
											   onSave,
											   onExport,
										   }: Props) {
	return (
		<div className='sticky top-[200px] z-20 w-full border-b border-gray-200 bg-white shadow-sm'>
			<div className='flex items-center gap-x-4 px-6 py-4'>
				<div className='flex items-center'>
					<div className='flex' onClick={onBack}>
						{isOpen && <ChevronLeft size={16} className='text-gray-600 transition-transform' />}
						{isOpen && <p className='ml-3 text-xs font-bold uppercase text-gray-600'>Back</p>}
					</div>
					{!isOpen && (
						<ChevronLeft
							size={16}
							className='ml-2 -rotate-180 text-gray-600 transition-transform'
							onClick={() => setIsOpen(!isOpen)}
						/>
					)}
					{isOpen && (
						<div className='ml-[140px]' onClick={() => setIsOpen(false)}>
							<SquareMinus size={16} className='transition-transform hover:bg-gray-100' />
						</div>
					)}
				</div>

				<div className='ml-6 flex items-center gap-3 text-gray-600'>
					<span className='inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-bold text-gray-600 ring-1 ring-inset ring-gray-500/10'>
						{formatDate(createdAt)}
					</span>
					<span className='inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-bold text-gray-600 ring-1 ring-inset ring-gray-500/10'>
						{formatTime(createdAt)}
					</span>
					<span className='mx-2 text-lg text-gray-400'>•</span>
					<span className='flex items-center text-sm text-gray-800'>
						Created by&nbsp;
						<UserIcon className='inline h-4 w-4' />
						&nbsp;{creatorName}
					</span>
				</div>

				<div className='ml-auto flex items-center gap-3'>
					{(selectedMenuName === 'People' || selectedMenuName === 'General Details') &&
						enableSaveAll &&
						!isReadOnly && (
							<Button size='sm' className='mx-2' onClick={onSave} disabled={loadingLogId}>
								{loadingLogId ? 'Saving...' : 'Save All'}
							</Button>
						)}
					{!isReadOnly && (
						<DownloadIcon
							onClick={onExport}
							className='h-5 w-5 cursor-pointer text-primary hover:text-primary'
						/>
					)}
					{isReadOnly && (
						<>
							<DownloadIcon className='h-5 w-5 cursor-pointer text-gray-500' />
							<ShareIcon className='h-5 w-5 cursor-pointer text-gray-500' />
						</>
					)}
				</div>
			</div>
		</div>
	);
}
