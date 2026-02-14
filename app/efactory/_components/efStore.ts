export type Tenant = { id: string; name?: string };
export type Factory = { id: string; tenantId: string; name?: string };
export type Department = { id: string; factoryId: string; name: string; outputs?: string[] };

export type PlanTask = {
  id: string;
  title: string;
  desc: string;
  outputs: string[];
  durationH: number;
  priority: "P1" | "P2" | "P3";
  closeInDays: number;
  reminderH: number;
  postpones: number;
  postponeDays: number;
};

const K = {
  theme: "ef.theme.v1",
  lang: "ef.lang.v1",
  currentTenant: "ef.currentTenant.v1",
  tenants: "ef.tenants.v1",
  factories: "ef.factories.v1",        // Record<string, Factory[]>
  departments: "ef.departments.v1",    // Record<string, Department[]>
  roles: "ef.roles.v1",                // string[]
  users: "ef.users.v1",                // {email, name, roles[]}
  plan: "ef.plan.v1"                   // PlanTask[]
};

function safeParse<T>(raw: string | null, fallback: T): T {
  try { return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
}

export function getTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  return (window.localStorage.getItem(K.theme) as any) || "dark";
}
export function setTheme(v: "dark" | "light") {
  window.localStorage.setItem(K.theme, v);
}

export function getLang(): "en" | "ar" {
  if (typeof window === "undefined") return "en";
  return (window.localStorage.getItem(K.lang) as any) || "en";
}
export function setLang(v: "en" | "ar") {
  window.localStorage.setItem(K.lang, v);
}

export function getCurrentTenant(): string {
  if (typeof window === "undefined") return "riyadhstone";
  return window.localStorage.getItem(K.currentTenant) || "riyadhstone";
}
export function setCurrentTenant(id: string) {
  window.localStorage.setItem(K.currentTenant, id);
}

export function loadTenants(): Tenant[] {
  if (typeof window === "undefined") return [];
  return safeParse<Tenant[]>(window.localStorage.getItem(K.tenants), []);
}
export function saveTenant(t: Tenant) {
  const list = loadTenants();
  const next = [...list.filter(x => x.id !== t.id), t].sort((a,b)=>a.id.localeCompare(b.id));
  window.localStorage.setItem(K.tenants, JSON.stringify(next));
}

export function loadFactories(tenantId: string): Factory[] {
  if (typeof window === "undefined") return [];
  const all = safeParse<Record<string, Factory[]>>(window.localStorage.getItem(K.factories), {});
  return Array.isArray(all[tenantId]) ? all[tenantId] : [];
}
export function saveFactory(f: Factory) {
  const all = safeParse<Record<string, Factory[]>>(window.localStorage.getItem(K.factories), {});
  const list = Array.isArray(all[f.tenantId]) ? all[f.tenantId] : [];
  const next = [...list.filter(x => x.id !== f.id), f].sort((a,b)=>a.id.localeCompare(b.id));
  all[f.tenantId] = next;
  window.localStorage.setItem(K.factories, JSON.stringify(all));
}

export function loadDepartments(factoryId: string): Department[] {
  if (typeof window === "undefined") return [];
  const all = safeParse<Record<string, Department[]>>(window.localStorage.getItem(K.departments), {});
  return Array.isArray(all[factoryId]) ? all[factoryId] : [];
}
export function saveDepartment(d: Department) {
  const all = safeParse<Record<string, Department[]>>(window.localStorage.getItem(K.departments), {});
  const list = Array.isArray(all[d.factoryId]) ? all[d.factoryId] : [];
  const next = [...list.filter(x => x.id !== d.id), d].sort((a,b)=>a.id.localeCompare(b.id));
  all[d.factoryId] = next;
  window.localStorage.setItem(K.departments, JSON.stringify(all));
}

export function loadRoles(): string[] {
  if (typeof window === "undefined") return [];
  return safeParse<string[]>(window.localStorage.getItem(K.roles), ["admin","supervisor","qc","hse"]);
}
export function saveRoles(roles: string[]) {
  window.localStorage.setItem(K.roles, JSON.stringify(Array.from(new Set(roles)).sort()));
}

export type EFUser = { email: string; name: string; roles: string[] };
export function loadUsers(): EFUser[] {
  if (typeof window === "undefined") return [];
  return safeParse<EFUser[]>(window.localStorage.getItem(K.users), []);
}
export function saveUser(u: EFUser) {
  const list = loadUsers();
  const next = [...list.filter(x => x.email !== u.email), u].sort((a,b)=>a.email.localeCompare(b.email));
  window.localStorage.setItem(K.users, JSON.stringify(next));
}

export function defaultPlan(): PlanTask[] {
  return [
    { id:"t1", title:"Confirm tenant + factory data", desc:"Verify IDs, naming, and registry structure before building anything else.", outputs:["Tenant ID","Factory ID(s)","Registry baseline"], durationH:1, priority:"P1", closeInDays:1, reminderH:3, postpones:0, postponeDays:0 },
    { id:"t2", title:"Create core departments", desc:"Define the operational backbone: production, QC, HSE, logistics, admin.", outputs:["Department list","Owners","Outputs per dept"], durationH:1.5, priority:"P1", closeInDays:2, reminderH:6, postpones:0, postponeDays:0 },
    { id:"t3", title:"Define roles & permissions", desc:"Minimum permissions first. Avoid broad access and role mixing.", outputs:["Roles","Permissions matrix","Approval rules"], durationH:2, priority:"P1", closeInDays:2, reminderH:8, postpones:0, postponeDays:0 },
    { id:"t4", title:"Create admin user + assign roles", desc:"Create the first admin (owner) and validate access boundaries.", outputs:["Admin user","Role assignments","Audit baseline"], durationH:1, priority:"P2", closeInDays:3, reminderH:8, postpones:0, postponeDays:0 },
    { id:"t5", title:"Client onboarding (first request)", desc:"Create the client entry and test document/request flow end-to-end.", outputs:["Client profile","First request logged","Response template"], durationH:1, priority:"P2", closeInDays:3, reminderH:12, postpones:0, postponeDays:0 },
    { id:"t6", title:"Site visit scheduling (if needed)", desc:"Only if physical verification is required. Record and close with evidence.", outputs:["Visit slot","Checklist","Visit report"], durationH:2, priority:"P3", closeInDays:5, reminderH:24, postpones:0, postponeDays:0 }
  ];
}

export function loadPlan(): PlanTask[] {
  if (typeof window === "undefined") return [];
  const p = safeParse<PlanTask[]>(window.localStorage.getItem(K.plan), []);
  return Array.isArray(p) && p.length ? p : defaultPlan();
}
export function savePlan(tasks: PlanTask[]) {
  window.localStorage.setItem(K.plan, JSON.stringify(tasks));
}

export function exportJSON(filename: string, data: any) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
