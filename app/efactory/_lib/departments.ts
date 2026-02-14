export type EFDept = {
  id: string;
  name: string;
  short: string;
  colorHint: "green"|"blue"|"amber"|"neutral";
};

export const EF_DEPARTMENTS: EFDept[] = [
  { id:"production",   name:"Production",        short:"Daily output, line status, WIP, blockers.", colorHint:"green" },
  { id:"quality",      name:"Quality Control",   short:"ITP/QCP, inspections, NCR/CAPA, approvals.", colorHint:"blue" },
  { id:"hse",          name:"HSE",               short:"Safety, incidents, permits, risk register.", colorHint:"amber" },
  { id:"maintenance",  name:"Maintenance",       short:"Assets, PM plans, downtime, spares.", colorHint:"neutral" },
  { id:"warehouse",    name:"Warehouse",         short:"Stock, receiving, issuing, batch traceability.", colorHint:"blue" },
  { id:"logistics",    name:"Logistics",         short:"Delivery plans, tracking, site handoffs.", colorHint:"amber" },
  { id:"planning",     name:"Planning",          short:"Schedules, constraints, workload mix, KPIs.", colorHint:"green" },
  { id:"procurement",  name:"Procurement",       short:"RFQs, POs, supplier approvals, lead times.", colorHint:"neutral" },
  { id:"finance",      name:"Finance",           short:"Costs, cashflow signals, approvals, budget lines.", colorHint:"blue" },
  { id:"hr",           name:"Human Resources",   short:"Staffing, training matrix, compliance.", colorHint:"amber" },
  { id:"engineering",  name:"Engineering",       short:"Specs, drawings, method statements, changes.", colorHint:"green" },
  { id:"it",           name:"IT / Systems",      short:"Access control, devices, audit logs (proto).", colorHint:"neutral" },
];

export function deptById(id: string){
  return EF_DEPARTMENTS.find(d => d.id === id);
}