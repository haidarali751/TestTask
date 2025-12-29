import { cn } from "@/lib";
import { Badge } from "@/components/ui";
import { Clock, CheckCircle2, XCircle, PackageCheck } from "lucide-react";
import type { MaterialStatus } from "@/types";

interface StatusBadgeProps {
  status: MaterialStatus;
  className?: string;
}

const statusConfig: Record<
  MaterialStatus,
  {
    label: string;
    icon: typeof Clock;
    className: string;
  }
> = {
  pending: {
    label: "Pending",
    icon: Clock,
    className:
      "bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500/25",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    className:
      "bg-red-500/15 text-red-400 border-red-500/30 hover:bg-red-500/25",
  },
  fulfilled: {
    label: "Fulfilled",
    icon: PackageCheck,
    className:
      "bg-blue-500/15 text-blue-400 border-blue-500/30 hover:bg-blue-500/25",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 font-medium border transition-colors",
        config.className,
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
