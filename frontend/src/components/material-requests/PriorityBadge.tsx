import { cn } from "@/lib";
import { Badge } from "@/components/ui";
import { AlertTriangle, ArrowUp, Minus, ArrowDown } from "lucide-react";
import type { MaterialPriority } from "@/types";

interface PriorityBadgeProps {
  priority: MaterialPriority;
  className?: string;
}

const priorityConfig: Record<
  MaterialPriority,
  {
    label: string;
    icon: typeof AlertTriangle;
    className: string;
  }
> = {
  urgent: {
    label: "Urgent",
    icon: AlertTriangle,
    className: "bg-red-500/15 text-red-400 border-red-500/30",
  },
  high: {
    label: "High",
    icon: ArrowUp,
    className: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  },
  medium: {
    label: "Medium",
    icon: Minus,
    className: "bg-slate-500/15 text-slate-400 border-slate-500/30",
  },
  low: {
    label: "Low",
    icon: ArrowDown,
    className: "bg-slate-500/15 text-slate-500 border-slate-600/30",
  },
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn("gap-1 font-medium border", config.className, className)}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
