import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { StatusBadge } from "@/components/material-requests";
import { ArrowRight, Loader2 } from "lucide-react";
import type { MaterialStatus, MaterialRequestWithRelations } from "@/types";

interface StatusUpdateDialogProps {
  request: MaterialRequestWithRelations | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string, status: MaterialStatus) => Promise<void>;
  isLoading?: boolean;
}

const statusOptions: { value: MaterialStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "fulfilled", label: "Fulfilled" },
];

// Define valid status transitions
const validTransitions: Record<MaterialStatus, MaterialStatus[]> = {
  pending: ["approved", "rejected"],
  approved: ["fulfilled", "rejected"],
  rejected: ["pending"],
  fulfilled: [],
};

export function StatusUpdateDialog({
  request,
  open,
  onOpenChange,
  onConfirm,
  isLoading = false,
}: StatusUpdateDialogProps) {
  const [newStatus, setNewStatus] = useState<MaterialStatus | "">("");

  if (!request) return null;

  const availableStatuses = validTransitions[request.status as MaterialStatus];

  const handleConfirm = async () => {
    if (!newStatus) return;
    await onConfirm(request.id, newStatus);
    setNewStatus("");
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setNewStatus("");
    }
    onOpenChange(open);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="bg-slate-900 border-slate-800">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-white">
            Update Request Status
          </AlertDialogTitle>
          <AlertDialogDescription className="text-slate-400">
            Change the status for{" "}
            <span className="font-medium text-white">
              {request.material_name}
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="py-4">
          {/* Current status */}
          <div className="mb-4">
            <p className="mb-2 text-sm text-slate-400">Current Status</p>
            <StatusBadge status={request.status as MaterialStatus} />
          </div>

          {/* Status change visualization */}
          {availableStatuses.length > 0 ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-400">Select New Status</p>
              <div className="flex items-center gap-3">
                <StatusBadge status={request.status as MaterialStatus} />
                <ArrowRight className="h-4 w-4 text-slate-500" />
                <Select
                  value={newStatus}
                  onValueChange={(v) => setNewStatus(v as MaterialStatus)}
                >
                  <SelectTrigger className="w-[180px] bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-800">
                    {statusOptions
                      .filter((opt) => availableStatuses.includes(opt.value))
                      .map((option) => (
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
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4 text-center">
              <p className="text-sm text-slate-400">
                This request has been{" "}
                <span className="font-medium text-white">fulfilled</span> and
                cannot be updated further.
              </p>
            </div>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel className="bg-transparent border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">
            Cancel
          </AlertDialogCancel>
          {availableStatuses.length > 0 && (
            <AlertDialogAction
              onClick={handleConfirm}
              disabled={!newStatus || isLoading}
              className="bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Status"
              )}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
