import React, { useState } from 'react';
import { router, Link, usePage } from '@inertiajs/react';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/solid';
import { Toast } from '@/utils/toast';
import Pagination from '@/components/A_shared/Pagination';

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

const ITEMS_PER_PAGE = 5;

export default function RolesPermissionsListView({ roles }: { roles: any }) {
	const { auth } = usePage().props as unknown as { auth: Auth };
	const [searchQuery, setSearchQuery] = useState('');
	const [currentPage, setCurrentPage] = useState(1);

	if (auth.user.permissions.includes('permissions.none')) {
		return null;
	}

	const isReadOnly = auth.user.permissions.includes('permissions.read-only');

	const handleDelete = (id: string) => {
		router.delete(`/permission/delete/${id}`, {
			onSuccess: (response: any) => {
				Toast.success(response.props.auth.flash.message);
			},
			onError: (error: any) => {
				Toast.error(Object.keys(error)[0] ? Object.keys(error)[0] : 'Something went wrong');
			},
		});
	};

	const filteredRoles = roles.filter((role: any) => {
		const matchesSearch =
			role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			role.note?.toLowerCase().includes(searchQuery.toLowerCase());
		return matchesSearch;
	});
	const getStatusColor = (status: string) => {
		const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1);
		const colors = {
			Active: 'bg-emerald-100 text-emerald-900 border-emerald-200',
			Inactive: 'bg-red-100 text-red-900 border-red-200',
		};
		return colors[capitalizedStatus as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
	};
	return (
		<Card>
			<CardHeader></CardHeader>
			<CardContent>
				<div className='mb-4'>
					<div className='relative'>
						<Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
						<Input
							placeholder='Search roles...'
							className='max-w-sm pl-8'
							value={searchQuery}
							onChange={e => {
								setSearchQuery(e.target.value);
								setCurrentPage(1);
							}}
						/>
					</div>
				</div>
				<div className='rounded-md border'>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className='w-[80px]'>S.No</TableHead>
								<TableHead>Role Name</TableHead>
								<TableHead>Role Description</TableHead>
								<TableHead>Status</TableHead>
								{!isReadOnly && <TableHead className='text-right'>Actions</TableHead>}
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredRoles.map((role: any, index: number) => (
								<TableRow key={role.id}>
									<TableCell className='font-medium'>{index + 1}</TableCell>
									<TableCell className='font-medium'>{role.name}</TableCell>
									<TableCell>{role.note || 'No description provided'}</TableCell>
									<TableCell>
										<Badge className={`capitalize ${getStatusColor(role.status || '')}`}>
											{role?.status}
										</Badge>
									</TableCell>
									{!isReadOnly && (
										<TableCell className='text-right'>
											<div className='flex justify-end space-x-2'>
												<Link
													href={`/people-management/roles-permissions-list/edit/${role.id}`}
												>
													<PencilSquareIcon
														className={'h-5 w-5 cursor-pointer text-gray-500'}
													/>
													<span className='sr-only'>Edit</span>
												</Link>

												{role.name !== 'Admin' && (
													<AlertDialog>
														<AlertDialogTrigger>
															<TrashIcon className='h-5 w-5 cursor-pointer text-gray-500' />
															<span className='sr-only'>Delete</span>
														</AlertDialogTrigger>
														<AlertDialogContent>
															<AlertDialogHeader>
																<AlertDialogTitle>Delete Role</AlertDialogTitle>
																<AlertDialogDescription>
																	This action cannot be undone. This will permanently
																	delete this role and remove all associated
																	permissions.
																</AlertDialogDescription>
															</AlertDialogHeader>
															<AlertDialogFooter>
																<AlertDialogCancel className='mt-0'>
																	Cancel
																</AlertDialogCancel>
																<AlertDialogAction
																	onClick={() => handleDelete(role.id)}
																	className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
																>
																	Delete Role
																</AlertDialogAction>
															</AlertDialogFooter>
														</AlertDialogContent>
													</AlertDialog>
												)}
											</div>
										</TableCell>
									)}
								</TableRow>
							))}
							{filteredRoles.length === 0 && (
								<TableRow>
									<TableCell colSpan={5} className='h-24 text-center'>
										<div className='text-muted-foreground'>No roles found matching your search</div>
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
				<Pagination baseUrl='/people-management/roles-permissions-list' totalItems={roles.length + 1} />
			</CardContent>
		</Card>
	);
}
