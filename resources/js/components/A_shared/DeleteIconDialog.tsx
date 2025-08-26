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
import { TrashIcon } from '@heroicons/react/24/solid';

type Props = {
	showIcon?: boolean;
	buttonTitle?: string;
	dialogTitle?: string;
	dialogDescription?: string;
	onConfirm?: () => void;
	children?: React.ReactNode;
};

export function DeleteIconDialog({
	showIcon = false,
	buttonTitle = 'Delete',
	dialogTitle = 'Are you absolutely sure?',
	dialogDescription = 'This action cannot be undone. This will permanently delete your account and remove your data from our servers.',
	onConfirm,
	children
}: Props) {
	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				{children}
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{dialogTitle}</AlertDialogTitle>
					<AlertDialogDescription>{dialogDescription}</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction onClick={onConfirm}>Continue</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
