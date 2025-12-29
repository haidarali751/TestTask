import { Search, X, Filter } from "lucide-react";
import {
  Input,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Badge,
} from "@/components/ui";
import type { MaterialStatus, MaterialPriority } from "@/types";

export interface FilterValues {
  status: MaterialStatus | "all";
  priority: MaterialPriority | "all";
  search: string;
}

interface MaterialRequestFiltersProps {
  filters: FilterValues;
  onFiltersChange: (filters: FilterValues) => void;
  activeFilterCount: number;
}

const statusOptions: { value: MaterialStatus | "all"; label: string }[] = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "fulfilled", label: "Fulfilled" },
];

const priorityOptions: { value: MaterialPriority | "all"; label: string }[] = [
  { value: "all", label: "All Priorities" },
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

export function MaterialRequestFilters({
  filters,
  onFiltersChange,
  activeFilterCount,
}: MaterialRequestFiltersProps) {
  const handleStatusChange = (value: string) => {
    onFiltersChange({ ...filters, status: value as MaterialStatus | "all" });
  };

  const handlePriorityChange = (value: string) => {
    onFiltersChange({ ...filters, priority: value as MaterialPriority | "all" });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, search: e.target.value });
  };

  const clearFilters = () => {
    onFiltersChange({ status: "all", priority: "all", search: "" });
  };

  return (
    <div className="mb-6 space-y-4">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            placeholder="Search materials..."
            value={filters.search}
            onChange={handleSearchChange}
            className="pl-9 bg-slate-900/50 border-slate-800 text-white placeholder:text-slate-500 focus-visible:ring-blue-500/50"
          />
          {filters.search && (
            <button
              onClick={() => onFiltersChange({ ...filters, search: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Status filter */}
        <Select value={filters.status} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-[160px] bg-slate-900/50 border-slate-800 text-white focus:ring-blue-500/50">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-800">
            {statusOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="text-slate-300 focus:bg-slate-800 focus:text-white"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Priority filter */}
        <Select value={filters.priority} onValueChange={handlePriorityChange}>
          <SelectTrigger className="w-[160px] bg-slate-900/50 border-slate-800 text-white focus:ring-blue-500/50">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-800">
            {priorityOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="text-slate-300 focus:bg-slate-800 focus:text-white"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Active filters badge & clear button */}
        {activeFilterCount > 0 && (
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className="bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
            >
              <Filter className="mr-1 h-3 w-3" />
              {activeFilterCount} active
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="mr-1 h-3 w-3" />
              Clear
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
