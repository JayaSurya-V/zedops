import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { SurveyQuestion } from '@/interface/projectmanagement.interface';
import { DownloadIcon, FileIcon } from 'lucide-react';
import { formatFileSize } from '@/utils/helper';
import { ShimmerRows } from '@/components/A_shared/Shimmer';

interface Survey {
	id: number;
	survey_id: number;
	question: string;
	answer: string;
	description: string;
	attachments: string | null;
	created_at: string;
	updated_at: string;
}

const TABLE_HEADERS: { key: keyof Survey | 'actions'; label: string }[] = [
	{ key: 'question', label: 'Question' },
	{ key: 'answer', label: 'Answer' },
	{ key: 'description', label: 'Description' },
	{ key: 'attachments', label: 'Attachments' },
];

const surveys: Survey[] = [
	{
		id: 7,
		survey_id: 1,
		question: 'Any accidents on site today?',
		answer: 'No',
		description: ',m ,m asd.,',
		attachments: null,
		created_at: '2025-03-24T08:31:53.000000Z',
		updated_at: '2025-03-24T08:31:53.000000Z',
	},
	{
		id: 8,
		survey_id: 1,
		question: 'Is the site clean and organized?',
		answer: 'No',
		description: 's.d s,.',
		attachments: null,
		created_at: '2025-03-24T08:31:53.000000Z',
		updated_at: '2025-03-24T08:31:53.000000Z',
	},
];

const getStatusColor = (status: string): string => {
	const colors: Record<string, string> = {
		No: 'bg-destructive text-white',
		Yes: 'bg-green-800 text-white',
		'N/A': 'bg-yellow-800 text-white',
	};
	return colors[status] || 'bg-gray-100 text-gray-800';
};

interface SurveysWLListProps {
	surveys: SurveyQuestion[];
	isReadOnly: boolean;
	isLoading: boolean;
}

export default function SurveysWLList({ surveys, isReadOnly, isLoading }: SurveysWLListProps) {
	return (
		<div className='border-t border-gray-200'>
			<Table className=''>
				<TableHeader className={'border-t border-gray-200 bg-gray-100'}>
					<TableRow className={'text-xs/6 font-bold uppercase'}>
						{TABLE_HEADERS.map(header => (
							<TableHead className={'pl-8 font-semibold text-gray-700'} key={String(header.key)}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{isLoading ? (
						<ShimmerRows columnCount={TABLE_HEADERS.length} />
					) : surveys.length > 0 ? (
						surveys.map((survey, index) => (
							<TableRow key={index}>
								<TableCell className={'pl-8 text-gray-900'}>{survey.question}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									<div
										className={`${getStatusColor(survey.answer)} inline-block rounded-full px-2 py-1 text-xs font-semibold`}
									>
										{survey.answer}
									</div>
								</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>{survey.description}</TableCell>
								<TableCell className={'pl-8 text-gray-900'}>
									{survey.attachments ? (
										<div key={index} className='mb-2'>
											<a
												href={`/download-from-s3?key=${encodeURIComponent(survey.attachments?.file_path)}`}
												target='_blank'
												rel='noreferrer'
												download
												className='flex items-center'
											>
												<FileIcon size={16} className='mr-2' />
												<div className='flex flex-col'>
													<span className='text-sm font-medium'>
														{survey.attachments?.file_name}
													</span>
													<div className='flex items-center text-xs text-gray-500'>
														<span className='mr-1'>
															{formatFileSize(survey.attachments?.size)}
														</span>
														<span className='ml-1'>•</span>
														<span className='ml-1'>{survey.attachments?.mime}</span>
													</div>
												</div>
											</a>
										</div>
									) : (
										'No attachments'
									)}
								</TableCell>
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={6} className='h-24 text-center'>
								No records found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
