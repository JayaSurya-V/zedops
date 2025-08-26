import { cn } from "@/lib/utils";

interface MilestoneProps {
  title: string;
  date: string;
  project: string;
  status: "upcoming" | "delayed" | "completed";
}

export function Milestone({ title, date, project, status }: MilestoneProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
        return "bg-blue-50 text-blue-700 border-blue-300";
      case "delayed":
        return "bg-red-50 text-red-700 border-red-300";
      case "completed":
        return "bg-green-50 text-green-700 border-green-300";
      default:
        return "bg-gray-50 text-gray-700 border-gray-300";
    }
  };

  return (
    <div className="flex items-start space-x-4 rounded-lg border p-3 hover:bg-accent/5 transition-colors">
      <div className="flex-1 space-y-1">
        <p className="font-medium leading-none">{title}</p>
        <p className="text-sm text-muted-foreground">{project}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-medium">{date}</p>
        <p className={cn(
          "mt-1 text-xs px-2 py-0.5 rounded-full border inline-block",
          getStatusColor(status)
        )}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </p>
      </div>
    </div>
  );
} 