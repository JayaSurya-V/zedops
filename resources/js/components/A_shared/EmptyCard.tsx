import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyCardProps {
	title?: string;
	description?: string;
	className?: string;
	containerClassName?: string;
}

export const EmptyCard = ({
							  title = "No data available",
							  description = "No data available",
							  className,
							  containerClassName,
						  }: EmptyCardProps) => {
	return (
		<div className={cn('flex flex-col items-center justify-center py-8 border rounded-md mt-4', containerClassName)}>
			<FileText className={cn("w-8 h-8 mb-2", className)} />
			<p className="mt-1 font-semibold">{title}</p>
			<p className="text-sm mt-0.5">{description}</p>
		</div>
	);
};
