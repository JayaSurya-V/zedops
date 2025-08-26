import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface AlertDialog {
	isOpenAlert: boolean;
	title: any;
	description: any;
	handleOnClose: any;
	handleSubmit: any;
}
export function AlertDialogComponent({ isOpenAlert, title, description, handleOnClose, handleSubmit }: AlertDialog) {
	return (
		<AlertDialog open={isOpenAlert}>
			<AlertDialogContent>
				<AlertDialogHeader>
					{title && <AlertDialogTitle>{title}</AlertDialogTitle>}
					{description && <AlertDialogDescription>{description}</AlertDialogDescription>}
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel onClick={handleOnClose}>Cancel</AlertDialogCancel>
					<AlertDialogAction onClick={handleSubmit}>Yes</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
