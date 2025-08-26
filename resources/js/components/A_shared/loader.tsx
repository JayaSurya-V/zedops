import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoaderProps {
  className?: string;
  containerClassName?: string;
}

export const Loader = ({ className, containerClassName }: LoaderProps) => {
  return (
    <div className={cn('flex items-center justify-center py-8', containerClassName)}>
      <Loader2 className={cn("animate-spin", className)} />
    </div>
  );
};

export const ErrorMessage = ({ message, className }: { message: string; className?: string }) => {
  return (
    <div className={cn('flex items-center justify-center py-8 text-red-500', className)}>
      <p>{message}</p>
    </div>
  );
};
