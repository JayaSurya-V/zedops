import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { router } from '@inertiajs/react';
import { ArrowTopRightOnSquareIcon, PencilSquareIcon } from '@heroicons/react/16/solid';
import { EyeIcon, Trash2Icon } from 'lucide-react';
import SelectProjectList from '@/components/A_daily-logs/people/SelectProjectList';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';

const TABLE_HEADERS = [
	// { label: 'ID' },
	{ label: 'Title' },
	{ label: 'Description' },
	{ label: 'Tools' },
	{ label: 'Assigned Project' },
	{ label: 'Modified By' },
	{ label: 'Modified At' },
	{ label: 'Actions' },
];

export function WorkflowTemplateTable({ paginatedData }: { paginatedData: any[] }) {
	const [openProjectDrawer, setOpenProjectDrawer] = useState(false);

	return (
		<>
			<Table>
				<TableHeader className={''}>
					<TableRow className={'divide-cell text-xs/6 font-bold uppercase'}>
						{TABLE_HEADERS.map((header, idx) => (
							<TableHead key={idx} className={'table-head'}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{paginatedData.length === 0 ? (
						<TableRow className={'divide-cell'}>
							<TableCell colSpan={TABLE_HEADERS.length} className='py-6 text-center text-gray-500'>
								No requests found for the selected filters.
							</TableCell>
						</TableRow>
					) : (
						paginatedData.map((row, index) => (
							<React.Fragment key={row.id}>
								<TableRow className={'divide-cell'}>
									<TableCell
										className='flex cursor-pointer pl-4 font-semibold text-gray-900 hover:underline'
										onClick={() => {
											router.visit(`/workflow/template/details`);
										}}
									>
										{row.workflow_name} -
										<ArrowTopRightOnSquareIcon className='ml-1 mt-0.5 h-4 w-4' />
									</TableCell>
									<TableCell className='table-cell'>{row.workflow_description}</TableCell>
									<TableCell className='table-cell'>{row.tool}</TableCell>
									<TableCell
										className='flex cursor-pointer pl-4 font-semibold text-gray-900 hover:underline'
										onClick={() => {
											setOpenProjectDrawer(true);
										}}
									>
										{row.assigned_project} of 5
										<ArrowTopRightOnSquareIcon className='ml-1 mt-0.5 h-4 w-4' />
									</TableCell>
									<TableCell className='table-cell'>{row.modified_by}</TableCell>
									<TableCell className='table-cell'>{row.modified_at}</TableCell>
									<TableCell className='m-auto flex cursor-pointer items-center space-x-2'>
										<Buttonxs
											label={'View'}
											icon={<EyeIcon className={'h-4 w-4'} />}
											className='bg-secondary text-primary'
											onClick={() => {
												router.visit('/workflow/template/details');
											}}
										/>
										<Buttonxs
											label={'Edit'}
											icon={<PencilSquareIcon className={'h-4 w-4'} />}
											className='bg-secondary text-primary'
											onClick={() => {
												router.visit('/workflow/template/edit');
											}}
										/>
										<Buttonxs
											label={'Delete'}
											icon={<Trash2Icon className={'h-4 w-4'} />}
											className='bg-secondary text-primary'
											onClick={() => {

											}}
										/>
									</TableCell>
								</TableRow>
							</React.Fragment>
						))
					)}
				</TableBody>
			</Table>

			<DrawerWrapperRight
				open={openProjectDrawer}
				setOpen={setOpenProjectDrawer}
				title='Select Project'
				children={<SelectProjectList type='workflow' setOpen={setOpenProjectDrawer} />}
			/>
		</>
	);
}
