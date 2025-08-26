import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit, Plus } from 'lucide-react';
import { PencilSquareIcon } from '@heroicons/react/24/solid';

interface CreateNewFolderWLProps {
	onClick: (folderName: string) => void;
}

export function CreateEditNewFolderWL({ onClick, isCreate }: CreateNewFolderWLProps & { isCreate: boolean }) {
	const [folderName, setFolderName] = useState("");
	const [isOpen, setIsOpen] = useState(false);

	const handleCreate = () => {
		if (folderName.trim() !== "") {
			onClick(folderName);
			setFolderName("");
			setIsOpen(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<Button variant="ghost" size="icon" onClick={() => setIsOpen(true)}>
					{isCreate ? <Plus className="text-gray-500 w-5 h-5" /> : <PencilSquareIcon className="text-gray-500 w-4 h-4" />}
				</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-[400px]">
				<DialogHeader>
					<DialogTitle>{isCreate ? 'Create' : 'Edit'} New Folder</DialogTitle>
				</DialogHeader>
				<div className="py-4">
					<div className="items-center gap-4">
						<Label htmlFor="foldername" className="text-sm font-medium">
							Folder Name
						</Label>
						<Input
							id="foldername"
							value={folderName}
							onChange={(e) => setFolderName(e.target.value)}
							placeholder="Enter folder name"
							className="mt-2"
						/>
					</div>
				</div>
				<DialogFooter>
					<Button type="button" onClick={handleCreate}>
						{isCreate ? "Create" : "Edit"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
