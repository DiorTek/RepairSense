import type { Priority, RequestStatus } from "../types/request";

export const ROLES: string[] = ["Student", "Faculty"];

export const DEPARTMENTS: string[] = ["COT", "CEAS", "COE", "CME"];

export const CATEGORIES: string[] = [
  "Cleanliness",
  "IT / Network",
  "Furniture",
  "Plumbing",
  "Electrical",
  "Other",
];

export const PRIORITIES: Priority[] = ["Low", "Medium", "High"];

export const STATUSES: RequestStatus[] = ["pending", "progress", "resolved"];

export const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  progress: "In Progress",
  resolved: "Resolved",
};