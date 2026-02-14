import type { EFDepartmentId } from "./registry";

export type EFPriority = "P1" | "P2" | "P3";
export type EFRequestStatus = "draft" | "submitted" | "approved" | "rejected" | "closed";
export type EFDocType = "approval_note" | "method_statement" | "inspection" | "invoice" | "delivery_pod" | "custom";
export type EFTaskStatus = "open" | "in_progress" | "done";

export type EFRequest = {
  id: string;
  title: string;
  type: "info" | "approval" | "action" | "review";
  fromDept: EFDepartmentId;
  toDept: EFDepartmentId;
  priority: EFPriority;
  status: EFRequestStatus;
  createdAt: number;
  dueAt: number;
  notes?: string;
  approvals: string[]; // approval IDs
  docs: string[];      // doc IDs
  tasks: string[];     // task IDs
};

export type EFApproval = {
  id: string;
  requestId: string;
  dept: EFDepartmentId;        // which dept approved/rejected
  decision: "approved" | "rejected";
  decidedAt: number;
  comment?: string;
};

export type EFDoc = {
  id: string;
  requestId?: string;
  dept: EFDepartmentId;
  type: EFDocType;
  title: string;
  createdAt: number;
  summary: string;
};

export type EFTask = {
  id: string;
  requestId?: string;
  dept: EFDepartmentId;
  title: string;
  status: EFTaskStatus;
  createdAt: number;
  dueAt: number;
};

export type EFReading = {
  id: string;
  dept: EFDepartmentId;
  metric: string;          // e.g. "Output m2", "Reject rate", "Incidents"
  value: number;
  unit: string;
  at: number;
};

export type EFLogEntry = {
  id: string;
  dept: EFDepartmentId;
  title: string;
  detail: string;
  at: number;
  severity: "info" | "warn" | "risk";
  relatedRequestId?: string;
};

export type EFKPI = {
  id: string;
  dept: EFDepartmentId;
  name: string;
  value: number;
  target: number;
  unit: string;
  period: "today" | "week" | "month";
};

export type EFDbState = {
  version: 1;
  tenantId: string;
  factoryId: string;
  requests: EFRequest[];
  approvals: EFApproval[];
  docs: EFDoc[];
  tasks: EFTask[];
  readings: EFReading[];
  logs: EFLogEntry[];
  kpis: EFKPI[];
};