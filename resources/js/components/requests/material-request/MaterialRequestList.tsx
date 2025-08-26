import React, { useState, useEffect } from 'react';
import { AppPagination } from '@/components/A_shared/AppPagination';
import { Button } from '@/components/ui';
import { Plus } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useProjectStore } from '@/stores';
import { Project } from '@/interface/projectmanagement.interface';
import { MaterialRequestInterface } from '@/interface/request/material-request.interface';
import { MaterialRequestFilters } from '@/components/requests/material-request/MaterialRequestFilters';
import { MaterialRequestTable } from './MaterialRequestTable';

const PAGE_SIZE = 10;

export default function MaterialRequestList() {
	const { selectedProject } = useProjectStore();
	const { auth } = usePage().props as unknown as {
		auth: { user: { id: number; permissions: string[] } };
	};

	const [searchQuery, setSearchQuery] = useState('');
	const [selectedStatus, setSelectedStatus] = useState('all');
	const [page, setPage] = useState(1);

	const [allRequests, setAllRequests] = useState<MaterialRequestInterface[]>([]);
	const [loading, setLoading] = useState(false);

	const startIndex = (page - 1) * PAGE_SIZE;
	const paginatedRequests = allRequests.slice(startIndex, startIndex + PAGE_SIZE);
	const total = allRequests.length;

	const projectInitialValue = JSON.parse(
		localStorage.getItem(`project_management_start_inspection_project_${auth?.user?.id}`) ||
		'{"name": "", "id": null}'
	);
	const [projectValue, setProjectValue] = useState<{ name: string; id: number | null }>(projectInitialValue);
	const [projectList, setProjectList] = useState<Project[]>([]);
	const [projectLoading, setProjectLoading] = useState<boolean>(true);
	const [projectError, setProjectError] = useState<string | null>(null);

	useEffect(() => {
		fetchRequests();
	}, [searchQuery, selectedStatus, projectValue]);

	useEffect(() => {
		if (projectList.length && projectValue.id && !projectValue.name) {
			const match = projectList.find((p) => p.id === projectValue.id);
			if (match) {
				setProjectValue((prev) => ({ ...prev, name: match.project_name }));
			}
		}
	}, [projectList, projectValue.id, projectValue.name]);

	useEffect(() => {
		if (selectedProject?.id) {
			setProjectValue({ name: selectedProject.project_name, id: selectedProject.id });
		}
	}, [selectedProject?.id]);

	useEffect(() => {
		const fetchProjects = async () => {
			try {
				setProjectLoading(true);
				const response = await axios.get('/projects/all?limit=0-10');
				if (response.data?.status && response.data.data) setProjectList(response.data.data);
			} catch (err) {
				console.error('Error fetching projects:', err);
				setProjectError('Failed to load projects. Please try again later.');
			} finally {
				setProjectLoading(false);
			}
		};
		fetchProjects();
	}, []);

	const fetchRequests = async () => {
		try {
			setLoading(true);

			const params: Record<string, any> = {};
			if (searchQuery) params.search = searchQuery;
			if (selectedStatus !== 'all') params.status = selectedStatus;
			if (projectValue.id) params.project_id = projectValue.id;

			params.limit = 0-10;

			const res = await axios.get(route('material-requests.list'), { params });

			setAllRequests(res.data.data || []);
			setPage(1);
		} catch (err) {
			console.error('Failed to fetch requests:', err);
			setAllRequests([]);
		} finally {
			setLoading(false);
		}
	};

	const clearFilters = () => {
		setSearchQuery('');
		setSelectedStatus('all');
		setProjectValue({ name: '', id: null });
		setPage(1);
		fetchRequests();
	};

	return (
		<div className="mt-3 rounded-lg border bg-gray-100 p-3">
			<div className="mb-4 flex items-start justify-between">
				<div className="ml-3">
					<div className="text-base font-bold">Material Request</div>
					<div className="mt-1 text-sm font-medium text-gray-500">
						Here you can view material requests and their details.
					</div>
				</div>

				<Button className="my-auto" onClick={() => router.visit('/material-request/create')}>
					<Plus size={14} />
					Create Material Request
				</Button>
			</div>

			<div className="mx-auto grid grid-cols-1 gap-y-px overflow-hidden">
				<MaterialRequestFilters
					searchQuery={searchQuery}
					setSearchQuery={setSearchQuery}
					selectedStatus={selectedStatus}
					setSelectedStatus={setSelectedStatus}
					projectValue={projectValue}
					setProjectValue={setProjectValue}
					projectList={projectList}
					selectedProjectId={selectedProject?.id}
					authUserId={auth?.user?.id}
					clearFilters={clearFilters}
				/>

				<div className="mt-3 overflow-hidden rounded-lg border bg-white">
					{loading ? (
						<div className="py-6 text-center text-gray-500">Loading requests...</div>
					) : (
						<MaterialRequestTable paginatedData={paginatedRequests} fetchRequests={fetchRequests} />
					)}
				</div>

				<div className="mt-3 overflow-hidden rounded-lg border bg-white p-3">
					<AppPagination
						page={page}
						totalPages={Math.ceil(total / PAGE_SIZE)}
						onPageChange={setPage}
						showRange={`Showing ${
							paginatedRequests.length ? startIndex + 1 : 0
						}-${startIndex + paginatedRequests.length} of ${total}`}
					/>
				</div>
			</div>
		</div>
	);
}
