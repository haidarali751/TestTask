import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib";
import type {
  MaterialRequest,
  MaterialRequestInsert,
  MaterialRequestUpdate,
  MaterialStatus,
  MaterialPriority,
  MaterialRequestListResponse,
} from "@/types";

// Query keys for cache management
export const materialRequestKeys = {
  all: ["material-requests"] as const,
  lists: () => [...materialRequestKeys.all, "list"] as const,
  list: (filters: MaterialRequestFilters) =>
    [...materialRequestKeys.lists(), filters] as const,
  details: () => [...materialRequestKeys.all, "detail"] as const,
  detail: (id: string) => [...materialRequestKeys.details(), id] as const,
};

export interface MaterialRequestFilters {
  status?: MaterialStatus | "all";
  priority?: MaterialPriority | "all";
  projectId?: string | "all";
  search?: string;
}

// Fetch all material requests with optional filters
async function fetchMaterialRequests(
  filters: MaterialRequestFilters = {}
): Promise<MaterialRequestListResponse[]> {
  const { data, error } = await supabase.rpc("get_material_requests", {
    p_status: filters.status,
    p_priority: filters.priority,
    p_project_id: filters.projectId,
    p_search: filters.search,
  });

  if (error) {
    throw new Error(`Failed to fetch material requests: ${error.message}`);
  }

  console.log("data", data);

  return data as MaterialRequestListResponse[];
}

// Fetch single material request
async function fetchMaterialRequest(
  id: string
): Promise<MaterialRequestListResponse> {
  const { data: request, error: requestError } = await supabase
    .from("material_requests")
    .select(`*, project:projects(id, name)`)
    .eq("id", id)
    .single();

  const { data: requester, error: requesterError } = await supabase
    .rpc("get_user_by_id", { p_user_id: request?.requested_by || "" })
    .single();

  if (requestError) {
    throw new Error(`Failed to fetch requester: ${requestError.message}`);
  }

  console.log("requester", requester, requesterError);

  const MaterialRequestListResponse = {
    ...request,
    ...requester,
  };

  return MaterialRequestListResponse as unknown as MaterialRequestListResponse;
}

// Create material request
async function createMaterialRequest(
  request: Omit<MaterialRequestInsert, "id" | "created_at" | "updated_at">
): Promise<MaterialRequest> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("material_requests") as any)
    .insert(request)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create material request: ${error.message}`);
  }

  return data as MaterialRequest;
}

// Update material request
async function updateMaterialRequest({
  id,
  ...updates
}: MaterialRequestUpdate & { id: string }): Promise<MaterialRequest> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("material_requests") as any)
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update material request: ${error.message}`);
  }

  return data as MaterialRequest;
}

// Delete material request
async function deleteMaterialRequest(id: string): Promise<void> {
  const { error } = await supabase
    .from("material_requests")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to delete material request: ${error.message}`);
  }
}

// Update status only (optimized for status updates)
async function updateMaterialRequestStatus({
  id,
  status,
}: {
  id: string;
  status: MaterialStatus;
}): Promise<MaterialRequest> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("material_requests") as any)
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update status: ${error.message}`);
  }

  return data as MaterialRequest;
}

// =============================================
// React Query Hooks
// =============================================

/**
 * Hook to fetch material requests with filtering
 */
export function useMaterialRequests(filters: MaterialRequestFilters = {}) {
  return useQuery({
    queryKey: materialRequestKeys.list(filters),
    queryFn: () => fetchMaterialRequests(filters),
  });
}

/**
 * Hook to fetch a single material request
 */
export function useMaterialRequest(id: string) {
  return useQuery({
    queryKey: materialRequestKeys.detail(id),
    queryFn: () => fetchMaterialRequest(id),
    enabled: !!id,
  });
}

/**
 * Hook to create a new material request
 */
export function useCreateMaterialRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMaterialRequest,
    onSuccess: () => {
      // Invalidate all list queries to refetch
      queryClient.invalidateQueries({ queryKey: materialRequestKeys.lists() });
    },
  });
}

/**
 * Hook to update a material request
 */
export function useUpdateMaterialRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMaterialRequest,
    onSuccess: (data) => {
      // Update the specific item in cache
      queryClient.setQueryData(materialRequestKeys.detail(data.id), data);
      // Invalidate lists to ensure consistency
      queryClient.invalidateQueries({ queryKey: materialRequestKeys.lists() });
    },
  });
}

/**
 * Hook to delete a material request
 */
export function useDeleteMaterialRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMaterialRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: materialRequestKeys.lists() });
    },
  });
}

/**
 * Hook to update material request status with optimistic updates
 */
export function useUpdateMaterialRequestStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMaterialRequestStatus,
    // Optimistic update
    onMutate: async ({ id, status }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: materialRequestKeys.lists(),
      });

      // Snapshot the previous value
      const previousRequests = queryClient.getQueriesData({
        queryKey: materialRequestKeys.lists(),
      });

      // Optimistically update all matching queries
      queryClient.setQueriesData(
        { queryKey: materialRequestKeys.lists() },
        (old: MaterialRequestListResponse[] | undefined) => {
          if (!old) return old;
          return old.map((request) =>
            request.id === id ? { ...request, status } : request
          );
        }
      );

      // Return context with the snapshotted value
      return { previousRequests };
    },
    // If the mutation fails, use the context returned from onMutate to roll back
    onError: (_err, _variables, context) => {
      if (context?.previousRequests) {
        context.previousRequests.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
    },
    // Always refetch after error or success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: materialRequestKeys.lists() });
    },
  });
}
