import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
	status?: string;
	className?: string;
}

const StatusBadge = ({ status, className }: StatusBadgeProps) => {
	const getStatusColor = (status: string | undefined) => {
		switch (status?.toLowerCase()) {
			case 'open':
			case 'draft':
				return 'bg-gray-200 text-gray-800';
			case 'processing':
			case 'sent to vendor':
			case 'awaiting quotes':
				return 'bg-blue-100 text-blue-800';
			case 'quotes received':
				return 'bg-amber-100 text-amber-800';
			case 'vendor selected':
				return 'bg-green-100 text-green-800';
			case 'closed':
				return 'bg-purple-100 text-purple-800';
			case 'approved':
				return 'bg-emerald-100 text-emerald-800';
			case 'rejected':
				return 'bg-red-100 text-red-800';
			case 'submitted':
				return 'bg-indigo-100 text-indigo-800';
			case 'not entered':
				return 'bg-gray-100 text-gray-800';
			default:
				return 'bg-gray-200 text-gray-800';
		}
	};

	return (
		<Badge className={cn(getStatusColor(status), "font-medium", className)}>
			{status}
		</Badge>
	);
};

export default StatusBadge;
