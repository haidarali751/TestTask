import { useState } from "react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Button,
  Skeleton,
} from "@/components/ui";
import {
  StatusBadge,
  PriorityBadge,
  StatusUpdateDialog,
} from "@/components/material-requests";
import {
  MoreHorizontal,
  Edit,
  Trash2,
  RefreshCw,
  Package,
  User,
  Calendar,
  FolderOpen,
} from "lucide-react";
import type {
  MaterialPriority,
  MaterialRequestListResponse,
  MaterialStatus,
} from "@/types";
import { cn } from "@/lib";

interface MaterialRequestTableProps {
  requests: MaterialRequestListResponse[];
  isLoading: boolean;
  onEdit: (request: MaterialRequestListResponse) => void;
  onDelete: (id: string) => void;
  onStatusUpdate: (id: string, status: MaterialStatus) => Promise<void>;
  isUpdatingStatus: boolean;
}

const unitLabels: Record<string, string> = {
  kg: "kg",
  m: "m",
  pieces: "pcs",
  liters: "L",
  cubic_m: "m³",
  sq_m: "m²",
  tons: "t",
  bags: "bags",
  rolls: "rolls",
  sheets: "sheets",
};

export function MaterialRequestTable({
  requests,
  isLoading,
  onEdit,
  onDelete,
  onStatusUpdate,
  isUpdatingStatus,
}: MaterialRequestTableProps) {
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<MaterialRequestListResponse | null>(null);

  const handleStatusClick = (request: MaterialRequestListResponse) => {
    setSelectedRequest(request);
    setStatusDialogOpen(true);
  };

  const handleStatusConfirm = async (id: string, status: MaterialStatus) => {
    await onStatusUpdate(id, status);
    setStatusDialogOpen(false);
    setSelectedRequest(null);
  };

  if (isLoading) {
    return <TableSkeleton />;
  }

  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/30 py-16">
        <Package className="h-12 w-12 text-slate-600" />
        <h3 className="mt-4 text-lg font-medium text-white">
          No material requests
        </h3>
        <p className="mt-1 text-sm text-slate-400">
          Get started by creating a new material request.
        </p>
      </div>
    );
  }

  console.log("requests", requests);

  return (
    <>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400 font-medium">
                Material
              </TableHead>
              <TableHead className="text-slate-400 font-medium">
                Quantity
              </TableHead>
              <TableHead className="text-slate-400 font-medium">
                Status
              </TableHead>
              <TableHead className="text-slate-400 font-medium">
                Priority
              </TableHead>
              <TableHead className="text-slate-400 font-medium">
                Project
              </TableHead>
              <TableHead className="text-slate-400 font-medium">
                Requested By
              </TableHead>
              <TableHead className="text-slate-400 font-medium">Date</TableHead>
              <TableHead className="text-slate-400 font-medium w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((request, index) => (
              <TableRow
                key={request.id}
                className={cn(
                  "border-slate-800/50 transition-colors hover:bg-slate-800/30",
                  "animate-fade-in"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                      <Package className="h-4 w-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">
                        {request.material_name}
                      </p>
                      {request.notes && (
                        <p className="text-xs text-slate-500 truncate max-w-[200px]">
                          {request.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="font-mono text-white">
                    {request.quantity?.toLocaleString()}
                  </span>
                  <span className="ml-1 text-slate-400">
                    {unitLabels[request.unit] || request.unit}
                  </span>
                </TableCell>
                <TableCell>
                  <button
                    onClick={() => handleStatusClick(request)}
                    className="cursor-pointer"
                  >
                    <StatusBadge status={request.status as MaterialStatus} />
                  </button>
                </TableCell>
                <TableCell>
                  <PriorityBadge
                    priority={request.priority as MaterialPriority}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <FolderOpen className="h-3.5 w-3.5 text-slate-500" />
                    {request.project_name || (
                      <span className="text-slate-500">Unassigned</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    {request.requested_by_name || "Unknown"}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    {format(new Date(request.requested_at), "MMM d, yyyy")}
                  </div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-700"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-48 bg-slate-900 border-slate-800"
                    >
                      <DropdownMenuItem
                        onClick={() => handleStatusClick(request)}
                        className="text-slate-300 focus:bg-slate-800 focus:text-white cursor-pointer"
                      >
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Update Status
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onEdit(request)}
                        className="text-slate-300 focus:bg-slate-800 focus:text-white cursor-pointer"
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Request
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-slate-800" />
                      <DropdownMenuItem
                        onClick={() => onDelete(request.id)}
                        className="text-red-400 focus:bg-red-500/10 focus:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <StatusUpdateDialog
        request={selectedRequest}
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        onConfirm={handleStatusConfirm}
        isLoading={isUpdatingStatus}
      />
    </>
  );
}

function TableSkeleton() {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-slate-800 hover:bg-transparent">
            <TableHead className="text-slate-400 font-medium">
              Material
            </TableHead>
            <TableHead className="text-slate-400 font-medium">
              Quantity
            </TableHead>
            <TableHead className="text-slate-400 font-medium">Status</TableHead>
            <TableHead className="text-slate-400 font-medium">
              Priority
            </TableHead>
            <TableHead className="text-slate-400 font-medium">
              Project
            </TableHead>
            <TableHead className="text-slate-400 font-medium">
              Requested By
            </TableHead>
            <TableHead className="text-slate-400 font-medium">Date</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(5)].map((_, i) => (
            <TableRow key={i} className="border-slate-800/50">
              <TableCell>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-lg bg-slate-800" />
                  <Skeleton className="h-4 w-32 bg-slate-800" />
                </div>
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-16 bg-slate-800" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-6 w-20 rounded-full bg-slate-800" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-6 w-16 rounded-full bg-slate-800" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-24 bg-slate-800" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-20 bg-slate-800" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-20 bg-slate-800" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-8 w-8 rounded bg-slate-800" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
