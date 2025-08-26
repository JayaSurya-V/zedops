import React, { useState } from 'react';
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import AppOutlineButton from '@/components/A_shared/AppOutlineButton';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import InspectionTemplateForm from '@/components/settings/InspectionTemplate/InspectionTemplateForm';
import { router, usePage } from '@inertiajs/react';
import SelectContactsWLList from '@/components/A_daily-logs/people/SelectContactsWLList';
import SelectProjectList from '@/components/A_daily-logs/people/SelectProjectList';
import { Toast } from '@/utils/toast';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import { Button } from '@/components/ui/button';
import Pagination from '@/components/A_shared/Pagination';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

export interface InspectionTemplate {
	id: number;
	name: string;
	description?: string;
	type?: string;
	// require_photo_on?: string;
	inspection_template_project: any;
	projects?: string;
	created_at: string;
	updated_at: string;
	enabled: boolean;
}

interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

const TABLE_HEADERS: { key: keyof InspectionTemplate | 'actions'; label: string }[] = [
	{ key: 'name', label: 'Title' },
	{ key: 'description', label: 'Description' },
	{ key: 'type', label: 'Type' },
	// { key: 'requires_observation', label: 'Requires Observation' },
	// { key: 'require_photo_on', label: 'Require Photo On' },
	{ key: 'projects', label: 'Projects' },
	{ key: 'actions', label: 'Action' },
];

export default function InspectionTemplateList() {
	const { allInspectionTemplate, projectCount } = usePage().props as unknown as {
		allInspectionTemplate: { data: InspectionTemplate[] };
		projectCount: number;
	};
	const { auth } = usePage<{ auth: Auth }>().props;

	// Return null if user has no access
	if (auth.user.permissions.includes('inspection_template.none')) {
		return null;
	}

	// Read-only mode
	const isReadOnly = auth.user.permissions.includes('inspection_template.read-only');

	const [open, setOpen] = useState<number | null>(null);
	const [editInspectionTemplate, setEditInspectionTemplate] = useState<InspectionTemplate | null>(null);
	const [openInspectionTemplateDrawer, setOpenInspectionTemplateDrawer] = React.useState(false);
	const [deleteInspectionTemplate, setDeleteInspectionTemplate] = useState(false);
	const [openProjectDrawer, setOpenProjectDrawer] = useState(false);
	const [selectedTemplateId, setSelectedTemplateId] = useState<any>(undefined);

	const handleDelete = (templateId: number) => {
		setOpen(templateId);
		router.delete(route('settings.delete-inspection-template', { id: templateId }), {
			onSuccess: () => {
				setOpen(null);
				setDeleteInspectionTemplate(false);
				Toast.success('Inspection template deleted successfully');
			},
			onError: () => {
				Toast.error('Failed to delete inspection template');
			},
			onFinish: () => {
				setOpen(null);
				setDeleteInspectionTemplate(false);
			},
		});
	};

	const handleEnableTemplate = (templateId: number, checked: boolean) => {
		router.put(
			route('settings.enable-inspection-template', { id: templateId, enabled: checked }),
			{},
			{
				onSuccess: () => {
					Toast.success(`${checked ? 'Enabled' : 'Disabled'} inspection template successfully`);
				},
				onError: () => {
					Toast.error('Failed to enable inspection template');
				},
			}
		);
	};

	return (
		<div className='border border-gray-200 capitalize'>
			<Table>
				<TableHeader className='bg-gray-100'>
					<TableRow className='text-xs/6 font-bold uppercase'>
						{TABLE_HEADERS.map(header => (
							<TableHead className='pl-8 font-semibold text-gray-700' key={String(header.key)}>
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{allInspectionTemplate?.data?.map(template => {
						return (
							<TableRow key={template.id}>
								<TableCell className='pl-8 text-gray-900'>{template.name}</TableCell>
								<TableCell className='pl-8 text-gray-900'>{template.description}</TableCell>
								<TableCell className='pl-8 text-gray-900'>{template.type}</TableCell>

								<TableCell
									className='cursor-pointer pl-8 text-gray-900 hover:underline'
									onClick={() => {
										setSelectedTemplateId(template);
										setOpenProjectDrawer(true);
									}}
								>
									{`${template?.inspection_template_project?.length} of ${projectCount}`}
								</TableCell>

								<TableCell className='pointer-events-auto flex items-center space-x-4 pl-8 text-gray-900'>
									{!isReadOnly && (
										<>
											<div
												className='text-success cursor-pointer font-semibold'
												onClick={() => {
													router.visit(`/settings/inspection-template/edit/${template.id}`);
												}}
											>
												<PencilSquareIcon className='h-5 w-5 text-gray-500' />
											</div>
											<Switch
												id={`toggle-${template.id}`}
												checked={template.enabled}
												onCheckedChange={(checked: boolean) =>
													handleEnableTemplate(template.id, checked)
												}
											/>
										</>
									)}
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
			<Pagination baseUrl='/settings/inspection-template' totalItems={allInspectionTemplate?.data?.length} />
			<DrawerWrapperRight
				open={openProjectDrawer}
				setOpen={setOpenProjectDrawer}
				title='Select Project'
				children={
					<SelectProjectList
						existingProjectIds={selectedTemplateId?.inspection_template_project.map(
							(project: any) => project.project_id
						)}
						selectedTemplateId={selectedTemplateId?.id}
						type='inspection'
						setOpen={setOpenProjectDrawer}
					/>
				}
			/>
		</div>
	);
}
