import React, { useEffect, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';

export default function AddEditSectionDialog({
	isAdd = true,
	onAdd,
	onEdit,
	sectionToEdit,
	open,
	setOpen,
}: {
	isAdd?: boolean;
	onAdd?: (section: { id: number; name: string; repeat: boolean }) => void;
	onEdit?: (section: { id: number; name: string; repeat: boolean }) => void;
	sectionToEdit?: { id: number; name: string; repeat: boolean } | null;
	open?: boolean;
	setOpen?: (open: boolean) => void;
}) {
	const [sectionName, setSectionName] = useState('');
	const [repeatFields, setRepeatFields] = useState(false);

	// Set values when editing
	useEffect(() => {
		if (!isAdd && sectionToEdit) {
			setSectionName(sectionToEdit.name);
			setRepeatFields(sectionToEdit.repeat);
		}
	}, [isAdd, sectionToEdit]);

	const handleSave = () => {
		if (!sectionName.trim()) return;

		const updatedSection = {
			id: isAdd ? Date.now() : sectionToEdit?.id || Date.now(),
			name: sectionName,
			repeat: repeatFields,
		};

		if (isAdd && onAdd) {
			onAdd(updatedSection);
		} else if (!isAdd && onEdit) {
			onEdit(updatedSection);
		}

		// Reset and close
		setSectionName('');
		setRepeatFields(false);
		setOpen?.(false);
	};

	const handleCancel = () => {
		setSectionName('');
		setRepeatFields(false);
		setOpen?.(false);
	};

	return (
		<>
			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent className='sm:max-w-[400px]'>
					<DialogHeader>
						<DialogTitle>{isAdd ? 'Add New' : 'Edit'} Section</DialogTitle>
					</DialogHeader>

					<div className='grid gap-4 py-4'>
						<div className='text-sm'>{isAdd ? 'Create a new section.' : 'Edit this section.'}</div>
						<div className='mb-6 mt-4 grid gap-5'>
							<div>
								<div className='pb-2 text-sm font-semibold'>
									Section Name <strong className='text-destructive'>*</strong>
								</div>
								<Input
									type='text'
									placeholder='Enter section name'
									value={sectionName}
									onChange={e => setSectionName(e.target.value)}
								/>
							</div>

							<div>
								<div className='mt-2 pb-2 text-sm font-semibold'>Repeat Fields</div>
								<div className='mt-1.5 flex items-center space-x-2'>
									<Checkbox
										id='repeatFields'
										checked={repeatFields}
										onCheckedChange={checked => setRepeatFields(Boolean(checked))}
									/>
									<label htmlFor='repeatFields' className='pl-1 text-sm'>
										Repeat fields for this section
									</label>
								</div>
								<div className='pt-4 text-xs'>
									When this option is enabled, all fields in this section will be repeated on the form.
								</div>
							</div>
						</div>
					</div>

					<DialogFooter>
						<DialogClose asChild>
							<Button variant='ghost' type='button' onClick={handleCancel}>
								Cancel
							</Button>
						</DialogClose>
						<Button type='button' onClick={handleSave}>
							{isAdd ? 'Add' : 'Edit'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
}
