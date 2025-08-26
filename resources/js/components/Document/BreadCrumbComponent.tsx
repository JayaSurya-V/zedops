import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { router } from '@inertiajs/react';

export function BreadcrumbComponent({ ancestors }: any) {
	function openFolder(path: string) {
		// Use the router to navigate
		router.visit(route('myFiles', { folder: path }));
	}

	return (
		<Breadcrumb>
			<BreadcrumbList>
				{ancestors?.length > 0 && <BreadcrumbSeparator />}

				{ancestors?.data.map((ancestor: { name: string; path: string }, index: number) => (
					<div key={ancestor.path}>
						{index === 0 ? (
							<BreadcrumbItem className='cursor-pointer'>
								<div onClick={() => openFolder(ancestor.path)}>Home</div>

								<BreadcrumbSeparator />
							</BreadcrumbItem>
						) : (
							<>
								{' '}
								<BreadcrumbItem className='cursor-pointer'>
									<div onClick={() => openFolder(ancestor.path)}>{ancestor.name}</div>
									<BreadcrumbSeparator />
								</BreadcrumbItem>
								{index < ancestors.length - 1 && <BreadcrumbSeparator />}
							</>
						)}
					</div>
				))}
			</BreadcrumbList>
		</Breadcrumb>
	);
}
