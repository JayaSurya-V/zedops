import React, { useState, useMemo, useEffect } from 'react';
import { AppPagination } from '@/components/A_shared/AppPagination';
import { PurchaseRequestFilters } from './PurchaseRequestFilters';
import { PurchaseRequestTable } from './PurchaseRequestTable';
import { useProjectStore } from '@/stores';
import { usePage } from '@inertiajs/react';
import { PurchaseRequestInterface } from '@/interface/request/purchase-request.interface';
import { Project } from '@/interface/projectmanagement.interface';
import axios from 'axios';

const PAGE_SIZE = 10;

export default function PurchaseRequestList() {
	const { selectedProject } = useProjectStore();
	const { auth } = usePage().props as unknown as {
		auth: { user: { id: number; permissions: string[] } };
	};

	const [searchQuery, setSearchQuery] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [selectedStatus, setSelectedStatus] = useState('all');
	const [page, setPage] = useState(1);

	const [allRequests, setAllRequests] = useState<PurchaseRequestInterface[]>([]);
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
		const handler = setTimeout(() => {
			setDebouncedSearch(searchQuery);
		}, 500);
		return () => {
			clearTimeout(handler);
		};
	}, [searchQuery]);

	useEffect(() => {
		fetchRequests();
	}, [debouncedSearch, selectedStatus, projectValue, page]);

	useEffect(() => {
		if (projectList.length && projectValue.id && !projectValue.name) {
			const match = projectList.find(p => p.id === projectValue.id);
			if (match) {
				setProjectValue(prev => ({ ...prev, name: match.project_name }));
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
			if (debouncedSearch) params.search = debouncedSearch;
			if (selectedStatus !== 'all') params.status = selectedStatus;
			if (projectValue.id) params.project_id = projectValue.id;
			params.limit = '0-10';
			const res = await axios.get(route('purchase-requests.list'), { params });
			setAllRequests(res.data.data || []);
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
		<div className={'mt-3 rounded-lg border bg-gray-100 p-3'}>
			<div className='mb-4 flex items-start justify-between'>
				<div className='ml-3'>
					<div className='text-base font-bold'>Purchase Request</div>
					<div className='mt-1 text-sm font-medium text-gray-500'>
						Here you can view purchase request and it's RFQ also you can create RFQ from here.
					</div>
				</div>
			</div>

			<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden'>
				<PurchaseRequestFilters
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

				<div className='mt-3 overflow-hidden rounded-lg border bg-white'>
					{loading ? (
						<div className='py-6 text-center text-gray-500'>Loading requests...</div>
					) : (
						<PurchaseRequestTable paginatedData={paginatedRequests} />
					)}
				</div>

				<div className='mt-3 overflow-hidden rounded-lg border bg-white p-3'>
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
