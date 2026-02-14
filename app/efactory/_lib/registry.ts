export type EFDepartmentId =
  | "production"
  | "quality"
  | "hse"
  | "maintenance"
  | "warehouse"
  | "logistics"
  | "planning"
  | "procurement"
  | "finance"
  | "hr"
  | "engineering"
  | "it";

export type EFDepartment = {
  id: EFDepartmentId;
  name: string;
  short: string;
  theme: "green" | "blue" | "amber" | "slate" | "red";
  hint: string;
};

export const EF_DEPARTMENTS: EFDepartment[] = [
  { id: "production",  name: "Production",        short: "Prod", theme: "green", hint: "Daily output, shifts, downtimes, execution." },
  { id: "quality",     name: "Quality Control",   short: "QC",   theme: "blue",  hint: "Approvals, NCRs, evidence, inspections." },
  { id: "hse",         name: "HSE",               short: "HSE",  theme: "amber", hint: "Safety permits, incidents, compliance logs." },
  { id: "maintenance", name: "Maintenance",       short: "Maint",theme: "slate", hint: "Assets, work orders, preventive tasks." },
  { id: "warehouse",   name: "Warehouse",         short: "WH",   theme: "slate", hint: "Stock, GRN, issues, bin movements." },
  { id: "logistics",   name: "Logistics",         short: "Logi", theme: "blue",  hint: "Dispatch, delivery, POD, routing." },
  { id: "planning",    name: "Planning",          short: "Plan", theme: "green", hint: "Schedules, constraints, capacity." },
  { id: "procurement", name: "Procurement",       short: "Proc", theme: "amber", hint: "RFQ, PO, vendor approvals." },
  { id: "finance",     name: "Finance",           short: "Fin",  theme: "slate", hint: "Costs, invoices, budgets." },
  { id: "hr",          name: "Human Resources",   short: "HR",   theme: "blue",  hint: "People, attendance, roles." },
  { id: "engineering", name: "Engineering",       short: "Eng",  theme: "green", hint: "Specs, drawings, method statements." },
  { id: "it",          name: "IT / Systems",      short: "IT",   theme: "slate", hint: "Access, audits, reliability." },
];

export function getDept(id: string) {
  return EF_DEPARTMENTS.find(d => d.id === id) ?? null;
}

export function assertDeptId(id: string): id is EFDepartmentId {
  return EF_DEPARTMENTS.some(d => d.id === id);
}