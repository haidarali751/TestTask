import { useState, useMemo, useCallback } from "react";
import { Plus, Download, FileSpreadsheet, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import {
  Layout,
  PageHeader,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  MaterialRequestFilters,
  MaterialRequestTable,
  MaterialRequestForm,
} from "@/components";
import type { FilterValues } from "@/components/material-requests";
import {
  useMaterialRequests,
  useCreateMaterialRequest,
  useUpdateMaterialRequest,
  useDeleteMaterialRequest,
  useUpdateMaterialRequestStatus,
  useAuth,
  useUserProfile,
} from "@/hooks";
import { exportToCSV, exportToExcel, exportSummaryReport } from "@/lib";
import type { MaterialRequestListResponse, MaterialStatus } from "@/types";

export function MaterialRequestsPage() {
  const { user } = useAuth();
  const { data: profile } = useUserProfile();

  // Filter state
  const [filters, setFilters] = useState<FilterValues>({
    status: "all",
    priority: "all",
    search: "",
  });

  // Dialog state
  const [formOpen, setFormOpen] = useState(false);
  const [editingRequest, setEditingRequest] =
    useState<MaterialRequestListResponse | null>(null);

  // Fetch material requests with filters
  const {
    data: requests = [],
    isLoading,
    error,
  } = useMaterialRequests({
    status: filters.status === "all" ? undefined : filters.status,
    priority: filters.priority === "all" ? undefined : filters.priority,
    search: filters.search || undefined,
  });

  // Mutations
  const createMutation = useCreateMaterialRequest();
  const updateMutation = useUpdateMaterialRequest();
  const deleteMutation = useDeleteMaterialRequest();
  const statusMutation = useUpdateMaterialRequestStatus();

  // Calculate active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.status !== "all") count++;
    if (filters.priority !== "all") count++;
    if (filters.search) count++;
    return count;
  }, [filters]);

  // Handlers
  const handleCreateNew = useCallback(() => {
    setEditingRequest(null);
    setFormOpen(true);
  }, []);

  const handleEdit = useCallback((request: MaterialRequestListResponse) => {
    setEditingRequest(request);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (id: string) => {
      if (!confirm("Are you sure you want to delete this request?")) return;

      try {
        await deleteMutation.mutateAsync(id);
        toast.success("Request deleted successfully");
      } catch {
        toast.error("Failed to delete request");
      }
    },
    [deleteMutation]
  );

  const handleStatusUpdate = useCallback(
    async (id: string, status: MaterialStatus) => {
      try {
        await statusMutation.mutateAsync({ id, status });
        toast.success(`Status updated to ${status}`);
      } catch {
        toast.error("Failed to update status");
      }
    },
    [statusMutation]
  );

  const handleFormSubmit = useCallback(
    async (data: {
      material_name: string;
      quantity: number;
      unit: string;
      priority: string;
      project_id?: string;
      notes?: string;
    }) => {
      try {
        if (editingRequest) {
          await updateMutation.mutateAsync({
            id: editingRequest.id,
            ...data,
            project_id: data.project_id || null,
          });
          toast.success("Request updated successfully");
        } else {
          // For creating, we need company_id and requested_by
          // In a real app, these would come from the user's profile
          await createMutation.mutateAsync({
            ...data,
            project_id: data.project_id || null,
            company_id:
              profile?.user_metadata.company_id ||
              "11111111-1111-1111-1111-111111111111",
            requested_by: user?.id || "demo-user-id",
          });
          toast.success("Request created successfully");
        }
        setFormOpen(false);
        setEditingRequest(null);
      } catch {
        toast.error(
          editingRequest
            ? "Failed to update request"
            : "Failed to create request"
        );
      }
    },
    [editingRequest, updateMutation, createMutation, profile, user]
  );

  // Export handlers
  const handleExportCSV = useCallback(() => {
    exportToCSV(requests, { filename: "material-requests" });
    toast.success("Exported to CSV");
  }, [requests]);

  const handleExportExcel = useCallback(() => {
    exportToExcel(requests, { filename: "material-requests" });
    toast.success("Exported to Excel");
  }, [requests]);

  const handleExportSummary = useCallback(() => {
    exportSummaryReport(requests);
    toast.success("Summary report exported");
  }, [requests]);

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-16">
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6 text-center">
            <h3 className="text-lg font-medium text-red-400">
              Error loading requests
            </h3>
            <p className="mt-2 text-sm text-slate-400">{error.message}</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <PageHeader
        title="Material Requests"
        description="Manage and track material requests for your construction projects"
      >
        {/* Export dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-700 hover:text-white"
            >
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-slate-900 border-slate-800"
          >
            <DropdownMenuItem
              onClick={handleExportCSV}
              className="text-slate-300 focus:bg-slate-800 focus:text-white cursor-pointer"
            >
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Export to CSV
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleExportExcel}
              className="text-slate-300 focus:bg-slate-800 focus:text-white cursor-pointer"
            >
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Export to Excel
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleExportSummary}
              className="text-slate-300 focus:bg-slate-800 focus:text-white cursor-pointer"
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              Export Summary Report
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Create button */}
        <Button
          onClick={handleCreateNew}
          className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700 shadow-lg shadow-blue-500/25"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Request
        </Button>
      </PageHeader>

      {/* Filters */}
      <MaterialRequestFilters
        filters={filters}
        onFiltersChange={setFilters}
        activeFilterCount={activeFilterCount}
      />

      {/* Stats cards */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        <StatCard label="Total" value={requests.length} color="blue" />
        <StatCard
          label="Pending"
          value={requests.filter((r) => r.status === "pending").length}
          color="amber"
        />
        <StatCard
          label="Approved"
          value={requests.filter((r) => r.status === "approved").length}
          color="emerald"
        />
        <StatCard
          label="Urgent"
          value={requests.filter((r) => r.priority === "urgent").length}
          color="red"
        />
      </div>

      {/* Table */}
      <MaterialRequestTable
        requests={requests}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusUpdate={handleStatusUpdate}
        isUpdatingStatus={statusMutation.isPending}
      />

      {/* Create/Edit Form */}
      <MaterialRequestForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleFormSubmit}
        editingRequest={editingRequest}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />
    </Layout>
  );
}

// Stat card component
function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "blue" | "amber" | "emerald" | "red";
}) {
  const colorClasses = {
    blue: "from-blue-500/20 to-cyan-500/10 border-blue-500/30 text-blue-400",
    amber:
      "from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400",
    emerald:
      "from-emerald-500/20 to-green-500/10 border-emerald-500/30 text-emerald-400",
    red: "from-red-500/20 to-rose-500/10 border-red-500/30 text-red-400",
  };

  return (
    <div
      className={`rounded-xl border bg-gradient-to-br p-4 ${colorClasses[color]}`}
    >
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}
