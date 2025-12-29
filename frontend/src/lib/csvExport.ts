import type { MaterialRequestListResponse } from "@/types/database";
import { format } from "date-fns";

/**
 * Escape a value for CSV (handles commas, quotes, newlines)
 */
function escapeCSV(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";

  const stringValue = String(value);

  // If contains comma, quote, or newline, wrap in quotes and escape existing quotes
  if (
    stringValue.includes(",") ||
    stringValue.includes('"') ||
    stringValue.includes("\n")
  ) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

/**
 * Format status for display
 */
function formatStatus(status: string): string {
  const statusMap: Record<string, string> = {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    fulfilled: "Fulfilled",
  };
  return statusMap[status] || status;
}

/**
 * Format priority for display
 */
function formatPriority(priority: string): string {
  const priorityMap: Record<string, string> = {
    low: "Low",
    medium: "Medium",
    high: "High",
    urgent: "Urgent",
  };
  return priorityMap[priority] || priority;
}

/**
 * Format unit for display
 */
function formatUnit(unit: string): string {
  const unitMap: Record<string, string> = {
    kg: "Kilograms",
    m: "Meters",
    pieces: "Pieces",
    liters: "Liters",
    cubic_m: "Cubic Meters",
    sq_m: "Square Meters",
    tons: "Tons",
    bags: "Bags",
    rolls: "Rolls",
    sheets: "Sheets",
  };
  return unitMap[unit] || unit;
}

export interface CSVExportOptions {
  filename?: string;
  includeTimestamp?: boolean;
}

/**
 * Export material requests to CSV format
 */
export function exportToCSV(
  requests: MaterialRequestListResponse[],
  options: CSVExportOptions = {}
): void {
  const { filename = "material-requests", includeTimestamp = true } = options;

  // Define CSV headers
  const headers = [
    "ID",
    "Material Name",
    "Quantity",
    "Unit",
    "Status",
    "Priority",
    "Project",
    "Requested By",
    "Requested Date",
    "Notes",
  ];

  // Convert data to CSV rows
  const rows = requests.map((request) => [
    escapeCSV(request.id),
    escapeCSV(request.material_name),
    escapeCSV(request.quantity),
    escapeCSV(formatUnit(request.unit)),
    escapeCSV(formatStatus(request.status)),
    escapeCSV(formatPriority(request.priority)),
    escapeCSV(request.project_name || "N/A"),
    escapeCSV(request.requested_by_name || "Unknown"),
    escapeCSV(format(new Date(request.requested_at), "yyyy-MM-dd HH:mm")),
    escapeCSV(request.notes || ""),
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  // Create Blob and download
  const blob = new Blob(["\ufeff" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  const timestamp = includeTimestamp
    ? `_${format(new Date(), "yyyy-MM-dd_HHmm")}`
    : "";

  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}${timestamp}.csv`);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Export material requests to Excel-compatible format (XLSX via CSV with BOM)
 * Note: For true XLSX export, consider using a library like xlsx or exceljs
 */
export function exportToExcel(
  requests: MaterialRequestListResponse[],
  options: CSVExportOptions = {}
): void {
  // For simplicity, we use CSV with BOM which Excel can open correctly
  // The BOM is added in exportToCSV
  exportToCSV(requests, {
    ...options,
    filename: options.filename || "material-requests-excel",
  });
}

/**
 * Generate a summary report in CSV format
 */
export function exportSummaryReport(
  requests: MaterialRequestListResponse[]
): void {
  // Status summary
  const statusCounts = requests.reduce((acc, req) => {
    acc[req.status] = (acc[req.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Priority summary
  const priorityCounts = requests.reduce((acc, req) => {
    acc[req.priority] = (acc[req.priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Project summary
  const projectCounts = requests.reduce((acc, req) => {
    const projectName = req.project_name || "Unassigned";
    acc[projectName] = (acc[projectName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const lines = [
    "Material Requests Summary Report",
    `Generated: ${format(new Date(), "yyyy-MM-dd HH:mm:ss")}`,
    "",
    "Status Summary",
    "Status,Count",
    ...Object.entries(statusCounts).map(
      ([status, count]) => `${formatStatus(status)},${count}`
    ),
    "",
    "Priority Summary",
    "Priority,Count",
    ...Object.entries(priorityCounts).map(
      ([priority, count]) => `${formatPriority(priority)},${count}`
    ),
    "",
    "Project Summary",
    "Project,Count",
    ...Object.entries(projectCounts).map(
      ([project, count]) => `${escapeCSV(project)},${count}`
    ),
    "",
    `Total Requests: ${requests.length}`,
  ];

  const csvContent = lines.join("\n");
  const blob = new Blob(["\ufeff" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `material-requests-summary_${format(new Date(), "yyyy-MM-dd")}.csv`
  );
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
