import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import axios from 'axios';
import { Toast } from '@/utils/toast';

interface AddBrandDialogProps {
	children: React.ReactNode;
	onCreated?: (brand: any) => void;
}

export function AddBrandDialog({ children, onCreated }: AddBrandDialogProps) {
	const [formData, setFormData] = useState({ name: '', description: '' });
	const [loading, setLoading] = useState(false);
	const [isOpen, setIsOpen] = useState(false);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormData(prev => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async () => {
		const name = formData.name.trim();
		const description = formData.description.trim();

		if (!name) {
			Toast.error('Brand name is required');
			return;
		}

		setLoading(true);
		try {
			const response = await axios.post(route('brand.store'), { name, description });
			const ok = response?.data?.status === true;
			if (ok) {
				const created = response?.data?.data ?? { name, description };
				Toast.success('Brand created successfully!');
				setFormData({ name: '', description: '' });
				setIsOpen(false);
				onCreated?.(created); // EMIT after success
			} else {
				Toast.error(response?.data?.message || 'Failed to create brand. Please try again.');
			}
		} catch (err) {
			Toast.error('Failed to create brand. Please try again.');
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog
			open={isOpen}
			onOpenChange={(open) => {
				setIsOpen(open);
			}}
		>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogContent className="sm:max-w-[425px]">
				<DialogHeader>
					<DialogTitle>Create Brand</DialogTitle>
					<DialogDescription>Use this form to create a new brand.</DialogDescription>
				</DialogHeader>

				<div className="my-4 space-y-6">
					<div>
						<div className="label">Brand Name</div>
						<Input
							id="name"
							name="name"
							placeholder="Vestal UPVC"
							value={formData.name}
							onChange={handleChange}
							disabled={loading}
						/>
					</div>
					<div>
						<div className="label">Brand Description</div>
						<Textarea
							id="description"
							rows={2}
							name="description"
							placeholder="Add brand description.."
							value={formData.description}
							onChange={handleChange}
							disabled={loading}
						/>
					</div>
				</div>

				<DialogFooter>
					<DialogClose asChild>
						<Button variant="outline" disabled={loading}>Cancel</Button>
					</DialogClose>
					<Button onClick={handleSubmit} disabled={loading}>
						{loading ? 'Saving...' : 'Save'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
