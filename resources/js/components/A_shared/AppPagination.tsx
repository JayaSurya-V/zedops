import React from 'react';
import { Button } from '@/components/ui';

interface PaginationProps {
	page: number;
	totalPages: number;
	onPageChange: (p: number) => void;
	showRange?: string;
}

export function AppPagination({ page, totalPages, onPageChange, showRange }: PaginationProps) {
	if (totalPages <= 1) return null;

	const handlePrev = () => onPageChange(Math.max(1, page - 1));
	const handleNext = () => onPageChange(Math.min(totalPages, page + 1));

	return (
		<div className='flex items-center justify-between pl-1'>
			{showRange && <div className='text-sm text-gray-600'>{showRange}</div>}
			<div className='flex items-center gap-1'>
				<Button variant='outline' size='sm' className='text-xs' onClick={handlePrev} disabled={page === 1}>
					Prev
				</Button>
				{Array.from({ length: totalPages }).map((_, idx) => (
					<Button
						variant={page === idx + 1 ? 'default' : 'outline'}
						size='sm'
						className='text-xs'
						key={idx + 1}
						onClick={() => onPageChange(idx + 1)}
					>
						{idx + 1}
					</Button>
				))}
				<Button
					variant='outline'
					size='sm'
					className='text-xs'
					onClick={handleNext}
					disabled={page === totalPages}
				>
					Next
				</Button>
			</div>
		</div>
	);
}
