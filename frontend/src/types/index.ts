export * from "./database";
export type MaterialUnit =
  | "kg"
  | "m"
  | "pieces"
  | "liters"
  | "cubic_m"
  | "sq_m"
  | "tons"
  | "bags"
  | "rolls"
  | "sheets";
export type MaterialStatus = "pending" | "approved" | "rejected" | "fulfilled";
export type MaterialPriority = "low" | "medium" | "high" | "urgent";
