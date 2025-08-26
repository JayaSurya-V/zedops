import _app from '@/pages/_app';
import React, { useEffect, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import RichTextEditor from '@/components/A_shared/RichTextEditor';
import { ArrowLeft, Check, CircleX, DownloadIcon, FileIcon, Loader2, Trash2Icon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PencilSquareIcon, TrashIcon, UserIcon } from '@heroicons/react/24/solid';
import InputFile from '@/components/Document/InputFile';
import { Toast } from '@/utils/toast';
import axios from 'axios';
import { Attachments, CommentInterface } from '@/interface/comments.interface';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';

export interface LineItems {
	id: number;
	name: string;
	quantity: string;
	uom: string;
	brand?: string;
	model?: string;
}

export default function ViewRequestPage() {
	const { request, auth } = usePage().props as unknown as {
		request: any;
		auth: { user: { id: number; name: string } };
	};

	const [responseFormData, setResponseFormData] = useState<{ comment: string; attachments: File[] }>({
		comment: '',
		attachments: [],
	});
	const [comments, setComments] = useState<CommentInterface[]>([]);
	const [enableEdit, setEnableEdit] = useState<number | null>(null);
	const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
	const [commentToDelete, setCommentToDelete] = useState<number | null>(null);
	const [updatingCommentId, setUpdatingCommentId] = useState<number | null>(null);

	const [deletingCommentId, setDeletingCommentId] = useState<number | null>(null);

	const [loading, setLoading] = useState({
		addComment: false,
		updateComment: false,
		deleteComment: false,
	});

	const handleUploadAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;
		setResponseFormData({
			...responseFormData,
			attachments: Array.from(files || []),
		});
	};

	const handleUpdateAttachment = (e: React.ChangeEvent<HTMLInputElement>, commentId: number) => {
		const files = e.target.files;
		const newAttachments = Array.from(files || []).map(file => ({
			filename: file.name,
			file: file,
		}));
		const commentIndex = comments.findIndex(comment => comment.id === commentId);
		if (commentIndex !== -1) {
			setComments(prevState => {
				const newComments: any[] = [...prevState];
				newComments[commentIndex].attachments = [...newComments[commentIndex].attachments, ...newAttachments];
				return newComments;
			});
		}
	};

	const fetchComments = async () => {
		try {
			const comments = await axios.get(route('correspondence.comments', request?.id));

			if (comments.data.success) {
				setComments(comments.data.comments);
			}
		} catch (error) {
			console.log('error occurred in fetchComments', error);
		}
	};

	const handleAddComments = () => {
		const rawComment = responseFormData.comment?.trim();
		const isEmptyComment = !rawComment || rawComment === '' || rawComment === '<p><br></p>';

		if (isEmptyComment) {
			Toast.error('Please enter a comment');
			return;
		}

		router.post(
			route('correspondence.comment'),
			{
				comment: responseFormData.comment,
				attachments: responseFormData.attachments,
				request_id: request?.id,
				request_name: request?.request_name,
				created_by: request?.created_by,
			},
			{
				preserveScroll: true,
				onBefore: () => {
					setLoading(prev => ({ ...prev, addComment: true }));
				},
				onSuccess: () => {
					setResponseFormData({
						comment: '',
						attachments: [],
					});
					Toast.success('Comment added successfully');
				},
				onError: () => {
					Toast.error('Failed to add comment');
				},
				onFinish: () => {
					setLoading(prev => ({ ...prev, addComment: false }));
					fetchComments();
				},
			}
		);
	};

	const handleUpdateComments = (commentId: number, comment: string, attachments: any[]) => {
		setUpdatingCommentId(commentId);

		router.post(
			route('correspondence.comment.update', commentId),
			{
				comment,
				attachments,
				request_id: request?.id,
				request_name: request?.request_name,
				created_by: request?.created_by,
			},
			{
				preserveScroll: true,
				onBefore: () => {
					setLoading(prev => ({ ...prev, updateComment: true }));
				},
				onSuccess: () => {
					setResponseFormData({
						comment: '',
						attachments: [],
					});
					Toast.success('Comment updated successfully');
					setEnableEdit(null);
				},
				onError: () => {
					Toast.error('Failed to update comment');
				},
				onFinish: () => {
					setLoading(prev => ({ ...prev, updateComment: false }));
					setUpdatingCommentId(null);
					fetchComments();
				},
			}
		);
	};

	const handleDeleteComments = (commentId: number) => {
		setDeletingCommentId(commentId); // 👈 Track which one is deleting

		router.delete(route('correspondence.comment.delete', commentId), {
			preserveScroll: true,
			onBefore: () => {
				setEnableEdit(null);
			},
			onSuccess: () => {
				Toast.success('Comment deleted successfully');
			},
			onError: () => {
				Toast.error('Failed to delete comment');
			},
			onFinish: () => {
				setDeletingCommentId(null); // 👈 Reset when done
				fetchComments();
			},
		});
	};

	const handleStatusChange = (value: string) => {
		router.post(
			route('correspondence.status.update', request?.id),
			{
				status: value,
			},
			{
				preserveScroll: true,
				onSuccess: () => {
					Toast.success('Status updated successfully');
				},
				onError: () => {
					Toast.error('Failed to update status');
				},
			}
		);
	};

	useEffect(() => {
		fetchComments();
	}, []);

	const handleEditChange = (comment: CommentInterface, value: string) => {
		const existingCommentIndex = comments.findIndex(item => item.id === comment.id);
		if (existingCommentIndex >= 0) {
			const newComments = [...comments];
			newComments[existingCommentIndex] = {
				...comments[existingCommentIndex],
				comments: value,
			};
			setComments(newComments);
		}
	};

	const existingAttachments = (existingAttachments: Attachments[], commentId: number) => {
		const removeExistingAttachment = (indexToRemove: number) => {
			setComments(prevComments =>
				prevComments.map(comment =>
					comment.id === commentId
						? {
								...comment,
								attachments: comment.attachments.filter((_, index) => index !== indexToRemove),
							}
						: comment
				)
			);
		};
		return (
			<div className='mt-4'>
				<h4 className='text-sm font-medium text-gray-700'>Attachments</h4>
				<div className='mt-2 space-y-2'>
					{existingAttachments.map((attachment: Attachments, index: number) => (
						<div
							key={index}
							className='flex items-center justify-between rounded-md border border-gray-200 p-2'
						>
							<div className='flex items-center space-x-2 text-sm text-gray-600'>
								<FileIcon className='h-4 w-4' />
								<span>{attachment?.filename}</span>
							</div>
							{attachment?.url && (
								<a
									href={`/download-from-s3?key=${encodeURIComponent(attachment?.url)}`}
									target='_blank'
									rel='noreferrer'
									download
									className='ml-auto'
								>
									<DownloadIcon className='h-4 w-4 text-gray-500 hover:text-primary' />
								</a>
							)}
							{commentId === enableEdit && (
								<button
									type='button'
									className='mx-2 text-red-500 hover:text-red-700 focus:outline-none'
									onClick={() => removeExistingAttachment(index)}
								>
									<Trash2Icon className='h-4 w-4' />
								</button>
							)}
						</div>
					))}
				</div>
			</div>
		);
	};
	return (
		<>
			<Head title='Correspondence Dashboard' />

			<div className='flex-1 space-y-4 p-8 pt-6'>
				<div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
					<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
						<div className='flex border-b py-6'>
							<div className='my-auto ml-6'>
								<Button
									variant={'outline'}
									onClick={() => {
										router.get(route('correspondence'));
									}}
								>
									<ArrowLeft className='h-4 w-4' />
								</Button>
							</div>

							<div>
								<span className='mb-4 px-8 text-center text-sm font-medium text-gray-500'>
									Project Name: <strong className='text-gray-700'>{request?.project}</strong>
								</span>
								<h2 className='px-8 text-lg font-bold tracking-tight'>{request?.request_name}</h2>
							</div>
						</div>

						<div className='bg-gray-100'>
							<div className='border bg-gray-100'>
								<div className='px-6 py-3'>
									<span className='text-xs'>Section</span>
									<div className='text-base font-bold text-gray-700'>General Info</div>
								</div>
							</div>

							<div className='bg-white'>
								<div className='px-6 py-3'>
									<div className='grid grid-cols-3 gap-4 py-2'>
										<div className=''>
											<div className={'ml-1 pb-2 text-sm font-semibold'}>Number</div>
											<div className={'ml-1 pb-2 text-sm text-gray-600'}>
												{request?.request_id}
											</div>
										</div>

										<div className=''>
											<div className={'ml-1 pb-2 text-sm'}>Status</div>
											<div className='block'>
												<Badge variant={request?.status === 'open' ? 'default' : 'destructive'}>
													{request?.status}
												</Badge>
											</div>
										</div>

										{/* <div className=''>
											<div className={'ml-1 pb-2 text-sm font-semibold'}>Subject</div>
											<div className={'ml-1 pb-2 text-sm text-gray-600'}>MR-01</div>
										</div> */}
									</div>
								</div>
							</div>
						</div>

						{request?.dynamic_fields?.map((section: any, index: number) => (
							<div key={index} className='mb-6 rounded-md border bg-gray-100'>
								{/* Section Header */}
								<div className='border-b bg-gray-100 px-6 py-3'>
									<span className='text-xs text-gray-500'>Section</span>
									<div className='text-base font-semibold capitalize text-gray-800'>
										{section?.section}
									</div>
								</div>

								{/* Main Table */}
								<div className='bg-white'>
									<Table>
										<TableHeader>
											<TableRow className='text-xs font-semibold uppercase text-gray-600'>
												<TableHead className='pl-8'>S/No</TableHead>
												{section?.fields?.map((field: any, idx: number) => (
													<TableHead key={idx} className='pl-8'>
														{field?.name}
													</TableHead>
												))}
											</TableRow>
										</TableHeader>
										<TableBody>
											<TableRow>
												<TableCell className='pl-8 text-gray-900'>1</TableCell>
												{section?.fields?.map((field: any) => (
													<TableCell key={field.id} className='pl-8 text-gray-900'>
														{field?.fieldType === 'dropdown' &&
														field?.dropdownSelectedOptions === 'list_of_users'
															? field?.labels?.join(', ')
															: field?.value === null || field?.value === undefined
																? '-'
																: field?.fieldType === 'boolean'
																	? field?.value
																		? 'Yes'
																		: 'No'
																	: field?.value}
													</TableCell>
												))}
											</TableRow>
											{section?.children?.map((child: any, childIndex: number) => (
												<TableRow key={childIndex}>
													<TableCell className='pl-8 text-gray-900'>
														{childIndex + 2}
													</TableCell>
													{child?.fields?.map((field: any) => (
														<TableCell key={field.id} className='pl-8 text-gray-900'>
															{field?.fieldType === 'dropdown' &&
															field?.dropdownSelectedOptions === 'list_of_users'
																? field?.labels?.join(', ')
																: field?.value === null || field?.value === undefined
																	? '-'
																	: field?.fieldType === 'boolean'
																		? field?.value
																			? 'Yes'
																			: 'No'
																		: field?.value}
														</TableCell>
													))}
												</TableRow>
											))}
										</TableBody>
									</Table>

									{/* Nested Child Tables */}
								</div>
							</div>
						))}

						<div className='bg-gray-100'>
							<div className='border-y bg-gray-100'>
								<div className='px-6 py-3'>
									<span className='text-xs'>Section</span>
									<div className='text-base font-bold text-gray-700'>Comments</div>
								</div>
							</div>

							<div className='bg-white'>
								<div className='px-6 py-3'>
									<div className='grid grid-cols-3 gap-4 py-2'>
										<div className='col-span-3'>
											<div className={'ml-1 pb-2 text-sm font-semibold'}>
												Description <strong className='text-destructive'>*</strong>
											</div>
											{/* <div
												className={'ml-1 pb-2 text-sm text-gray-600'}
												dangerouslySetInnerHTML={{
													__html: request?.comments
														? JSON.parse(request?.comments || '"N/A"')
														: 'N/A',
												}}
											/> */}
										</div>

										<div className='col-span-3'>
											<div className={'ml-1 pb-2 text-sm font-semibold'}>Attachments</div>
											<div className={'ml-1 pb-2 text-sm'}>
												{request?.attachments?.map((attachment: Attachments, index: number) => (
													<div
														key={index}
														className='my-2 flex items-center justify-between rounded-md border border-gray-200 p-2'
													>
														<div className='flex items-center space-x-2 text-sm text-gray-600'>
															<FileIcon className='h-4 w-4' />
															<span>{attachment?.filename}</span>
														</div>
														{attachment?.url && (
															<a
																href={`/download-from-s3?key=${encodeURIComponent(attachment?.url)}`}
																target='_blank'
																rel='noreferrer'
																download
																className='ml-auto'
															>
																<DownloadIcon className='h-4 w-4 text-gray-500 hover:text-primary' />
															</a>
														)}
													</div>
												))}
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div className='rounded-lg border border-gray-200 bg-white shadow-sm'>
						<div className='flex border-b py-6'>
							<div>
								<h2 className='px-8 text-lg font-bold tracking-tight'>Activity</h2>
							</div>
						</div>
						{comments?.map((comment: CommentInterface, index: number) => (
							<div key={index} className='grid grid-cols-3 gap-4 border-b px-6 py-4'>
								<div className='col-span-3 mb-2'>
									<div className='flex'>
										<div className='my-auto'>
											<UserIcon className='h-6 w-6' />
										</div>

										<div className='ml-3'>
											<div className={'ml-1 text-sm font-semibold'}>{comment?.creator}</div>
											<div
												className={'ml-1 mt-0.5 text-xs uppercase tracking-wide text-gray-600'}
											>
												{comment?.creator_role}
											</div>
										</div>
										<div className='ml-auto space-y-2'>
											<div className={'ml-1 mt-1 text-xs text-gray-600'}>
												{comment?.created_at}
											</div>
											{comment?.created_by === auth.user.id && (
												<div
													className={
														'float-right ml-1 mt-0.5 flex space-x-3 text-xs text-gray-600'
													}
												>
													{enableEdit !== comment?.id ? (
														<PencilSquareIcon
															className='h-4 w-4 cursor-pointer text-gray-500'
															onClick={() => setEnableEdit(comment?.id)}
														/>
													) : updatingCommentId === comment?.id ? (
														<Loader2 className='h-4 w-4 animate-spin text-green-500' />
													) : (
														<Check
															className='h-4 w-4 cursor-pointer text-green-500'
															onClick={() =>
																handleUpdateComments(
																	comment?.id,
																	comment?.comments,
																	comment?.attachments
																)
															}
														/>
													)}
													{enableEdit !== comment?.id ? (
														<AlertDialog
															open={openDeleteDialog && commentToDelete === comment?.id}
															onOpenChange={setOpenDeleteDialog}
														>
															<AlertDialogTrigger asChild>
																<TrashIcon
																	className='h-4 w-4 cursor-pointer text-gray-500'
																	onClick={() => {
																		setCommentToDelete(comment?.id);
																		setOpenDeleteDialog(true);
																	}}
																/>
															</AlertDialogTrigger>

															<AlertDialogContent>
																<AlertDialogHeader>
																	<AlertDialogTitle>Are you sure?</AlertDialogTitle>
																	<AlertDialogDescription>
																		This will permanently delete the comment and
																		cannot be undone.
																	</AlertDialogDescription>
																</AlertDialogHeader>
																<AlertDialogFooter>
																	<AppOutlineButton
																		title='Cancel'
																		onClick={() => {
																			setOpenDeleteDialog(false);
																			setCommentToDelete(null);
																		}}
																	/>
																	<AppButtonSolid
																		onClick={() =>
																			handleDeleteComments(comment?.id)
																		}
																		disabled={deletingCommentId === comment?.id}
																		className={
																			deletingCommentId === comment?.id
																				? 'opacity-50'
																				: ''
																		}
																	>
																		{deletingCommentId === comment?.id
																			? 'Deleting...'
																			: 'Delete'}
																	</AppButtonSolid>
																</AlertDialogFooter>
															</AlertDialogContent>
														</AlertDialog>
													) : (
														<CircleX
															className='h-4 w-4 cursor-pointer text-red-500'
															onClick={() => setEnableEdit(null)}
														/>
													)}
												</div>
											)}
										</div>
									</div>
								</div>

								<div className='col-span-3'>
									{enableEdit === comment?.id ? (
										<RichTextEditor
											value={comment?.comments}
											onChange={value => handleEditChange(comment, value)}
										/>
									) : (
										<div
											className={'ml-1 pb-2 text-sm text-gray-600'}
											dangerouslySetInnerHTML={{ __html: comment?.comments }}
										/>
									)}
								</div>

								<div className='col-span-2'>
									{enableEdit === comment?.id && (
										<InputFile
											handleInputFile={(e: React.ChangeEvent<HTMLInputElement>) =>
												handleUpdateAttachment(e, comment?.id)
											}
										/>
									)}
									{comment?.attachments?.length > 0 &&
										existingAttachments(comment?.attachments, comment?.id)}
								</div>
							</div>
						))}

						<hr />

						<div className='my-8 grid grid-cols-3 gap-6 px-8'>
							<div className=''>
								<div className={'ml-1 pb-2 text-sm font-semibold'}>Change Status</div>
								<Select value={request?.status} onValueChange={value => handleStatusChange(value)}>
									<SelectTrigger>
										<SelectValue placeholder='Select Status' />
									</SelectTrigger>
									<SelectContent>
										<SelectGroup>
											<SelectItem value='open'>Open</SelectItem>
											<SelectItem value='closed'>Closed</SelectItem>
										</SelectGroup>
									</SelectContent>
								</Select>
							</div>

							<div className='col-span-3'>
								<div className={'ml-1 pb-2 text-sm font-semibold'}>
									Response <strong className='text-destructive'>*</strong>
								</div>
								<RichTextEditor
									value={responseFormData.comment}
									onChange={value =>
										setResponseFormData({
											...responseFormData,
											comment: value,
										})
									}
								/>
							</div>

							<div className='col-span-3'>
								<div className={'ml-1 pb-2 text-sm font-semibold'}>Attachments</div>
								<InputFile handleInputFile={handleUploadAttachment} />
							</div>
						</div>
						<div className='mt-12 flex items-center gap-4 border-t'>
							<div className='ml-auto space-x-4 px-8 py-6'>
								<Button
									variant={'ghost'}
									onClick={() => {
										router.get(route('correspondence'));
									}}
								>
									Cancel
								</Button>

								{request?.created_by === auth?.user?.id && (
									<Button
										variant={'ghost'}
										onClick={() => {
											router.get(route('correspondence.edit', request?.id));
										}}
									>
										Edit
									</Button>
								)}

								<Button variant={'default'} onClick={handleAddComments} disabled={loading.addComment}>
									Post Response {loading.addComment && <Loader2 className='h-4 w-4 animate-spin' />}
								</Button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}

ViewRequestPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
