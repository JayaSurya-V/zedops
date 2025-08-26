import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function DialogComponent({
	setFolderName,
	folderName,
	handleCreateFolder,
	name,
	description,
	label,
	btnText,
}: any) {
	return (
		<>
			<Dialog>
				<DialogTrigger asChild>
					<Button onClick={() => setFolderName('')} variant='default'>
						{name}
					</Button>
				</DialogTrigger>
				<DialogContent className='sm:max-w-[425px]'>
					<DialogHeader>
						<DialogTitle>{name}</DialogTitle>
						<DialogDescription>{description}</DialogDescription>
					</DialogHeader>
					<div className='grid gap-4 py-4'>
						<div className='grid grid-cols-4 items-center gap-4'>
							<Label htmlFor='name' className='text-right'>
								{label}
							</Label>
							<Input
								onChange={e => setFolderName(e.target.value)}
								id='name'
								value={folderName}
								className='col-span-3'
							/>
						</div>
					</div>
					<DialogFooter>
						<DialogClose>
							<Button type='submit' onClick={() => handleCreateFolder()}>
								{btnText}
							</Button>
						</DialogClose>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
}
