import { CheckBoxComponent } from '@/components/Document/CheckBoxComponent';
import FileIconComponent from '@/components/Document/FileIconComponent';
import Modal from '@/components/Document/Modal';
import { router } from '@inertiajs/react';
import { TrashIcon } from 'lucide-react';
import { useState } from 'react';

interface WorkSpace {
	files: { data: FileItem[] };
	folder: { data: { id: number } } | null;
	selectedIds: number[];
	handleRowSelect: (id: number, checked: boolean) => void;
	setSelectedIds: (ids: number[]) => void;
}

interface FileItem {
	id: number;
	name: string;
	path: string;
	size: string;
	owner: string;
	is_favourite: boolean;
	updated_at: string;
}
const tableHead = ['', 'Name', 'Path', 'Size', 'Owner', 'Favourite', 'Updated At'];

export default function MainContentArea({ files, folder, selectedIds, handleRowSelect, setSelectedIds }: WorkSpace) {
	const [isModalOpen, setIsModalOpen] = useState({
		enable: false,
		title: '',
		message: '',
	});

	const allIds = files.data.map((item: FileItem) => item.id);
	const isAllSelected = allIds.length !== 0 ? selectedIds.length === allIds.length : false;

	const handleSelectAll = (isChecked: boolean) => {
		if (isChecked) {
			setSelectedIds(allIds);
		} else {
			setSelectedIds([]);
		}
	};

	const handleDeletePermanent = () => {
		try {
			const values: { all: boolean; ids: number[]; parent_id: number | null } = {
				all: isAllSelected,
				ids: selectedIds,
				parent_id: folder?.data?.id || null,
			};
			router.post('/document/file-delete', values, {
				onSuccess: () => {
					setIsModalOpen({
						enable: true,
						title: 'Success',
						message: `${values.ids.length} files moved to trash Successfully`,
					});
					setSelectedIds([]);
				},
			});
		} catch (error) {
			console.log('error occurred in deleted ', error);
		}
	};
	return (
		<>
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
			<div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
				<div className='sm:flex sm:items-center sm:justify-between'>
					<div>
						<p className='text-xl font-bold text-gray-900'>Share By Me</p>
						<p className='mt-1 text-sm font-medium text-gray-500'>
							Lorem ipsum dolor sit amet, consectetur adipis.
						</p>
					</div>

					<div className='mt-4 flex items-center justify-start sm:mt-0 sm:justify-end sm:space-x-7'>
						{selectedIds?.length !== 0 && (
							<>
								<TrashIcon
									onClick={handleDeletePermanent}
									className='cursor-pointer align-baseline text-red-500'
								/>
							</>
						)}
					</div>
				</div>

				<div className='mt-4 flex flex-col lg:mt-8'>
					<div className='-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8'>
						<div className='inline-block min-w-full py-2 align-middle md:px-6 lg:px-8'>
							<table className='min-w-full lg:divide-y lg:divide-gray-200'>
								<thead className='hidden lg:table-header-group'>
									<tr>
										<th className='px-4 py-3.5 text-left text-xs font-medium uppercase tracking-widest text-gray-500'>
											<CheckBoxComponent
												checked={isAllSelected}
												handleRowSelect={(e: boolean) => handleSelectAll(e)}
												label={null}
											/>
										</th>
										{tableHead.map(item => (
											<th
												key={item}
												className='px-4 py-3.5 text-left text-xs font-medium uppercase tracking-widest text-gray-500'
											>
												{item}
											</th>
										))}
										{/* <th className="relative py-3.5 pl-4 pr-4 md:pr-0">
                                            <span className="sr-only">
                                                {' '}
                                                Actions{' '}
                                            </span>
                                        </th> */}
									</tr>
								</thead>

								<tbody>
									{files?.data.map((item: FileItem) => (
										<>
											<tr key={item.id} className='bg-gray-50'>
												<td className='border-b px-4 py-2 text-sm text-gray-700'>
													<CheckBoxComponent
														label={null}
														checked={selectedIds?.includes(item.id)}
														handleRowSelect={(e: boolean) => handleRowSelect(item.id, e)}
													/>
												</td>

												<td className='cursor-pointer border-b px-4 py-2 text-sm font-medium text-gray-900'>
													<FileIconComponent handleClick={() => {}} file={item} />
												</td>
												<td className='border-b px-4 py-2 text-sm text-gray-700'>
													{item.name}
												</td>
												<td className='border-b px-4 py-2 text-sm text-gray-700'>
													{item.path}
												</td>
												<td className='border-b px-4 py-2 text-sm text-gray-700'>
													{item.size}
												</td>
												<td className='border-b px-4 py-2 text-sm text-gray-700'>
													{item.owner}
												</td>
												<td className='border-b px-4 py-2 text-sm text-gray-700'>
													{item.is_favourite ? 'Yes' : 'No'}
												</td>
												<td className='border-b px-4 py-2 text-sm text-gray-700'>
													{item.updated_at}
												</td>
											</tr>
										</>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
