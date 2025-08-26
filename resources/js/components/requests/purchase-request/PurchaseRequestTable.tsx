import React, { useEffect, useMemo, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Buttonxs } from '@/components/A_shared/Buttonxs';
import { router } from '@inertiajs/react';
import { ArrowTopRightOnSquareIcon, PencilSquareIcon } from '@heroicons/react/16/solid';
import { CircleCheckIcon, CircleDashedIcon, Trash2Icon } from 'lucide-react';
import { DeleteIconDialog } from '@/components/A_shared/DeleteIconDialog';
import { Toast } from '@/utils/toast';
import { PurchaseRequestInterface } from '@/interface/request/purchase-request.interface';
import moment from 'moment';
import axios from 'axios';
import { PurchaseRequestCTA } from '@/components/requests/purchase-request/PurchaseRequestCTA';

const TABLE_HEADERS = [
	{ label: 'Purchase Req. ID' },
	{ label: 'Title' },
	{ label: 'Project Name' },
	{ label: 'Items' },
	{ label: 'Priority' },
	{ label: 'Status' },
	{ label: 'Initiated' },
	{ label: 'Assigned' },
	{ label: 'Modified' },
	{ label: 'Workflow' },
	{ label: 'Actions' },
];

interface Props {
	paginatedData: PurchaseRequestInterface[];
	fetchRequests: () => void;
}

export function PurchaseRequestTable({ paginatedData, fetchRequests }: Props) {
	const [isConfigOpen, setIsConfigOpen] = useState(false);
	const [prefix, setPrefix] = useState('');
	const [serialStart, setSerialStart] = useState('');
	const [config, setConfig] = useState<any | null>(null);
	const [loading, setLoading] = useState(true);

	const currentYear = useMemo(() => new Date().getFullYear().toString(), []);
	const [errors, setErrors] = useState<{ prefix?: string; serialStart?: string }>({});

	useEffect(() => {
		fetchConfig();
	}, []);

	const fetchConfig = async () => {
		setLoading(true);
		try {
			const res = await axios.get(
				route('request-configuration.show', { request_type: 'purchase_request' })
			);
			if (res.data?.status === 'success') {
				setConfig(res.data.data);
			} else {
				setConfig(null);
			}
		} catch (err) {
			console.warn('No config found for purchase_request');
			setConfig(null);
		} finally {
			setLoading(false);
		}
	};

	const validate = () => {
		const nextErrors: { prefix?: string; serialStart?: string } = {};
		if (!/^[A-Za-z]{2,3}$/.test(prefix)) {
			nextErrors.prefix = 'Prefix must be 2–3 letters';
		}
		if (!/^\d{5}$/.test(serialStart)) {
			nextErrors.serialStart = 'Starting serial must be exactly 5 digits';
		}
		setErrors(nextErrors);
		return Object.keys(nextErrors).length === 0;
	};

	const handleDeletePurchaseRequest = (id: number) => {
		router.delete(route('purchase-requests.delete', id), {
			onSuccess: () => {
				Toast.success('Purchase request deleted successfully.');
				fetchRequests();
			},
			onError: () => {
				Toast.error('Failed to delete request');
			},
		});
	};

	const getPriorityBadge = (priority?: string) => {
		if (!priority) return <Badge variant="secondary">-</Badge>;
		switch (priority.toLowerCase()) {
			case 'high':
				return <Badge variant="destructive">High</Badge>;
			case 'medium':
				return <Badge variant="default">Medium</Badge>;
			case 'low':
				return <Badge variant="secondary">Low</Badge>;
			default:
				return <Badge variant="secondary">{priority}</Badge>;
		}
	};

	const getStatusBadge = (status?: string) => {
		if (!status) return <Badge variant="secondary">-</Badge>;
		switch (status.toLowerCase()) {
			case 'draft':
				return <Badge variant="secondary">Draft</Badge>;
			case 'pending':
				return <Badge variant="default">Pending</Badge>;
			case 'approved':
				return (
					<Badge variant="default" className="bg-accent">
						Approved
					</Badge>
				);
			case 'rejected':
				return <Badge variant="destructive">Rejected</Badge>;
			case 'completed':
				return <Badge variant="outline">Completed</Badge>;
			default:
				return <Badge variant="secondary">{status}</Badge>;
		}
	};

	if (loading) {
		return (
			<div className="flex h-64 items-center justify-center">
				<p className="text-gray-500">Loading configuration...</p>
			</div>
		);
	}

	if (!config) {
		return (
			<PurchaseRequestCTA
				isConfigOpen={isConfigOpen}
				setIsConfigOpen={setIsConfigOpen}
				prefix={prefix}
				setPrefix={setPrefix}
				serialStart={serialStart}
				setSerialStart={setSerialStart}
				currentYear={currentYear}
				errors={errors}
				validate={validate}
				fetchConfig={fetchConfig}
				fetchRequests={fetchRequests}
			/>
		);
	}

	return (
		<div className="w-full overflow-x-auto">
			<Table className="min-w-[1200px]">
				<TableHeader>
					<TableRow className="divide-cell text-xs/6 font-bold uppercase">
						{TABLE_HEADERS.map((header, idx) => (
							<TableHead key={idx} className="table-head whitespace-nowrap">
								{header.label}
							</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{paginatedData.length === 0 ? (
						<TableRow>
							<TableCell
								colSpan={TABLE_HEADERS.length}
								className="py-6 text-center text-gray-500 whitespace-nowrap"
							>
								No requests found for the selected filters.
							</TableCell>
						</TableRow>
					) : (
						paginatedData.map((row) => (
							<TableRow key={row.id} className="divide-cell">
								<TableCell
									className="flex cursor-pointer pl-4 font-semibold text-gray-900 hover:underline whitespace-nowrap"
									onClick={() => {
										router.visit(`/purchase-request/details/${row.id}`);
									}}
								>
									{row.request_id}
									<ArrowTopRightOnSquareIcon className="ml-1 mt-0.5 h-4 w-4" />
								</TableCell>
								<TableCell className="table-cell whitespace-nowrap">{row.title}</TableCell>
								<TableCell className="table-cell whitespace-nowrap">
									{row.project_name ?? '-'}
								</TableCell>
								<TableCell className="table-cell whitespace-nowrap">
									{row.items.length} items
								</TableCell>
								<TableCell className="table-cell whitespace-nowrap">
									{getPriorityBadge(row.priority)}
								</TableCell>
								<TableCell className="table-cell whitespace-nowrap">
									{getStatusBadge(row.status)}
								</TableCell>
								<TableCell className="table-cell whitespace-nowrap">
									{row.created_by ?? '-'}
								</TableCell>
								<TableCell className="table-cell whitespace-nowrap">
									{row.assignee_name?.length ?? '-'}
								</TableCell>
								<TableCell className="table-cell whitespace-nowrap">
									{moment(row.updated_at).format('DD MMM, YYYY') ?? '-'}
								</TableCell>
								<TableCell className="table-cell whitespace-nowrap">
									{row.status !== 'Draft' ? (
										!row.work_flow_status ? (
											<div className="m-auto flex items-center whitespace-nowrap">
												<CircleDashedIcon className="mr-2 h-4 w-4 text-blue-700" />
												<span className="text-blue-700">Started</span>
											</div>
										) : (
											<div className="m-auto flex items-center font-medium whitespace-nowrap">
												<CircleCheckIcon className="mr-2 h-4 w-4 text-accent" />
												<span className="-mt-[1.5px] text-accent">Approved</span>
											</div>
										)
									) : (
										<div className="m-auto flex items-center font-medium whitespace-nowrap">
											<CircleCheckIcon className="mr-2 h-4 w-4 text-destructive" />
											<span className="-mt-[1.5px] text-destructive">Not Started</span>
										</div>
									)}
								</TableCell>
								<TableCell className="m-auto flex items-center space-x-2 whitespace-nowrap">
									<Buttonxs
										label={'Edit'}
										icon={<PencilSquareIcon className={'h-4 w-4'} />}
										className="bg-secondary text-primary"
										onClick={() => {
											router.visit(`/purchase-request/edit/${row.id}`);
										}}
									/>
									<DeleteIconDialog
										dialogTitle="Delete Material Item"
										dialogDescription="Are you sure you want to delete this sub category? This action cannot be undone."
										onConfirm={() => handleDeletePurchaseRequest(row.id)}
									>
										<Buttonxs
											label={'Delete'}
											icon={<Trash2Icon className={'h-4 w-4'} />}
											className="bg-secondary text-primary"
										/>
									</DeleteIconDialog>
								</TableCell>
							</TableRow>
						))
					)}
				</TableBody>
			</Table>
		</div>
	);
}
