import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { router } from '@inertiajs/react';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/16/solid';
import { EyeIcon, SettingsIcon, Trash2Icon } from 'lucide-react';
import SelectProjectList from '@/components/A_daily-logs/people/SelectProjectList';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';

const TABLE_HEADERS = [
	// { label: 'ID' },
	{ label: 'Title' },
	// { label: 'Description' },
	{ label: 'Tools' },
	{ label: 'Workflow Manager' },
	{ label: 'Steps' },
	{ label: 'Status' },
	{ label: 'Actions' },
];

export function WorkflowTable({ paginatedData }: { paginatedData: any[] }) {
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
											router.visit(`/workflow/configure`);
										}}
									>
										{row.workflow_name}
										<ArrowTopRightOnSquareIcon className='ml-1 mt-0.5 h-4 w-4' />
									</TableCell>
									{/*<TableCell className='table-cell'>{row.workflow_description}</TableCell>*/}
									<TableCell className='table-cell'>{row.tool}</TableCell>
									<TableCell className='table-cell'>{row.workflow_manager}</TableCell>
									<TableCell className='table-cell'>{row.steps} steps</TableCell>
									<TableCell className='table-cell'>
										{row.status === 'Configured' && <Badge>{row.status}</Badge>}
										{row.status === 'Not Configured' && <Badge variant={'destructive'}>{row.status}</Badge>}
									</TableCell>
									<TableCell className='m-auto flex cursor-pointer items-center space-x-2'>
										<Buttonxs
											label={'Configure'}
											icon={<SettingsIcon className={'h-4 w-4'} />}
											className='bg-secondary text-primary'
											onClick={() => {
												router.visit('/workflow/configure');
											}}
										/>
										<Buttonxs
											label={'View'}
											icon={<EyeIcon className={'h-4 w-4'} />}
											className='bg-secondary text-primary'
											onClick={() => {
												router.visit('/workflow/details');
											}}
										/>
										<Buttonxs
											label={'Delete'}
											icon={<Trash2Icon className={'h-4 w-4'} />}
											className='bg-secondary text-primary'
											onClick={() => {
												// router.visit('/transfer-request/edit');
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
