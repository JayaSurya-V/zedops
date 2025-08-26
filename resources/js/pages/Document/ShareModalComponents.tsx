import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';

export function ShareModalComponent({
	selectedIds,
	parentId,
	isAllSelected,
}: {
	selectedIds: number[];
	parentId: number;
	isAllSelected: boolean;
}) {
	const [email, setEmail] = useState('');

	const handleShare = () => {
		const values = {
			all: isAllSelected ? 1 : 0,
			ids: selectedIds,
			parent_id: parentId,
		};
	};

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant='outline'>Share</Button>
			</DialogTrigger>
			<DialogContent className='sm:max-w-[425px]'>
				<DialogHeader>
					<DialogTitle>Shares</DialogTitle>
					<DialogDescription>Share file with users</DialogDescription>
				</DialogHeader>
				<div className='grid gap-4 py-4'>
					<div className='grid grid-cols-4 items-center gap-4'>
						<Label htmlFor='email' className='text-right'>
							Email
						</Label>
						<Input name='email' type='email' onChange={e => setEmail(e.target.value)} className='col-span-3' />
					</div>
				</div>
				<DialogFooter>
					<Button type='submit' onClick={handleShare}>
						Share
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
