export type Dept = { id: string; name: string; domain: "Ops"|"Gov"|"Support" };
export const DEPARTMENTS: Dept[] = [
  { id:"production",   name:"Production",        domain:"Ops" },
  { id:"quality",      name:"Quality Control",   domain:"Gov" },
  { id:"hse",          name:"HSE",               domain:"Gov" },
  { id:"maintenance",  name:"Maintenance",       domain:"Ops" },
  { id:"warehouse",    name:"Warehouse",         domain:"Ops" },
  { id:"logistics",    name:"Logistics",         domain:"Ops" },
  { id:"planning",     name:"Planning",          domain:"Gov" },
  { id:"procurement",  name:"Procurement",       domain:"Support" },
  { id:"finance",      name:"Finance",           domain:"Support" },
  { id:"hr",           name:"Human Resources",   domain:"Support" },
  { id:"engineering",  name:"Engineering",       domain:"Ops" },
  { id:"it",           name:"IT / Systems",      domain:"Support" },
];

export function deptName(id: string){
  return DEPARTMENTS.find(d=>d.id===id)?.name || id;
}
export function deptDomain(id: string){
  return DEPARTMENTS.find(d=>d.id===id)?.domain || "Ops";
}