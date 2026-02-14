"use client";

export type EFIndustry = "stone" | "landscaping" | "lighting_irrigation" | "generic";
export type EFTemplate = "templateA" | "templateB" | "templateC";

export type EFSourceRef = {
  id: string;
  kind: "file" | "link" | "note";
  label: string;
  url?: string;         // for links
  fileName?: string;    // for files (metadata only)
  fileType?: string;    // e.g. application/pdf, image/png (metadata only)
  addedAt: number;
};

export type EFMasterSourcesPack = {
  about: EFSourceRef[];   // "Who we are"
  future: EFSourceRef[];  // "Who we will be"
  notes?: string;
};

export type EFAutoProfile = {
  summary: string;
  identityHints: string[];     // derived prompts (proto)
  recommendedTemplate: EFTemplate;
  recommendedNextActions: string[];
  generatedAt: number;
};

export type EFTenant = {
  id: string;
  name: string;
  industry: EFIndustry;
  template: EFTemplate;
  standards: string[];         // selected frameworks/codes
  createdAt: number;

  masterSources: EFMasterSourcesPack;
  autoProfile: EFAutoProfile;

  primaryAccount: {
    ownerName: string;
    ownerEmail: string;
  };

  flags?: {
    onboardingCompleted?: boolean;
  };
};

const K = {
  tenants: "ef:tenants",
  activeTenantId: "ef:activeTenantId"
};

function uid(prefix="id"){
  return prefix + "_" + Math.random().toString(16).slice(2) + "_" + Date.now().toString(16);
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, v: T){
  localStorage.setItem(key, JSON.stringify(v));
}

export function getTenants(): EFTenant[] {
  return read<EFTenant[]>(K.tenants, []);
}
export function putTenants(x: EFTenant[]){
  write(K.tenants, x);
}

export function getActiveTenantId(): string | null {
  try { return localStorage.getItem(K.activeTenantId); } catch { return null; }
}
export function setActiveTenantId(id: string){
  localStorage.setItem(K.activeTenantId, id);
}

function buildAutoProfile(input:{
  name: string;
  industry: EFIndustry;
  template: EFTemplate;
  standards: string[];
  sources: EFMasterSourcesPack;
}): EFAutoProfile {

  const standardsLine = input.standards.length
    ? `Mapped to selected standards: ${input.standards.slice(0,6).join(", ")}${input.standards.length>6 ? "" : ""}.`
    : "No standards selected yet (prototype supports adding later).";

  const sourcesSignal = (input.sources.about.length + input.sources.future.length) > 0
    ? `Sources provided: ${input.sources.about.length} About + ${input.sources.future.length} Future.`
    : "No sources uploaded yet; profile is baseline (prototype).";

  const identityHints: string[] = [
    `Brand nucleus for ${input.name}: be evidence-driven, audit-friendly, and operationally traceable.`,
    `Industry=${input.industry}. Prefer metrics-first dashboards + traceable approvals.`,
    `Template=${input.template}. Keep UI glassy + minimal friction, with deep drilldown on-demand.`,
  ];

  const next: string[] = [
    "Invite department leads (12) and assign accountable owners.",
    "Define approval thresholds and request categories per department.",
    "Attach the first real evidence pack (SOP/QCP/ITP) into Docs registry.",
    "Enable a small KPI set (weekly) and run one full approval cycle end-to-end."
  ];

  // heuristic: recommend template by industry
  let recommendedTemplate: EFTemplate = input.template;
  if (input.industry === "stone") recommendedTemplate = "templateA";
  if (input.industry === "landscaping") recommendedTemplate = "templateB";
  if (input.industry === "lighting_irrigation") recommendedTemplate = "templateC";

  return {
    summary: `Auto-Generated Client Profile for ${input.name}. ${sourcesSignal} ${standardsLine}`,
    identityHints,
    recommendedTemplate,
    recommendedNextActions: next,
    generatedAt: Date.now()
  };
}

export function createTenant(input:{
  name: string;
  industry: EFIndustry;
  template: EFTemplate;
  standards: string[];
  masterSources: EFMasterSourcesPack;
  ownerName: string;
  ownerEmail: string;
}): string {

  const now = Date.now();
  const tenant: EFTenant = {
    id: uid("tenant"),
    name: input.name.trim(),
    industry: input.industry,
    template: input.template,
    standards: input.standards,
    createdAt: now,
    masterSources: input.masterSources,
    autoProfile: buildAutoProfile({
      name: input.name,
      industry: input.industry,
      template: input.template,
      standards: input.standards,
      sources: input.masterSources
    }),
    primaryAccount: {
      ownerName: input.ownerName.trim() || "Primary Owner",
      ownerEmail: input.ownerEmail.trim() || "owner@example.com"
    },
    flags: { onboardingCompleted: true }
  };

  const all = getTenants();
  all.unshift(tenant);
  putTenants(all);
  setActiveTenantId(tenant.id);
  return tenant.id;
}

export function addSourceRef(tenantId: string, lane: "about" | "future", ref: Omit<EFSourceRef,"id"|"addedAt">){
  const all = getTenants();
  const t = all.find(x => x.id === tenantId);
  if (!t) return;

  const r: EFSourceRef = {
    id: uid("src"),
    addedAt: Date.now(),
    ...ref
  };
  t.masterSources[lane].unshift(r);

  // regenerate auto profile (proto)
  t.autoProfile = buildAutoProfile({
    name: t.name,
    industry: t.industry,
    template: t.template,
    standards: t.standards,
    sources: t.masterSources
  });

  putTenants(all);
}

export function removeTenant(tenantId: string){
  const all = getTenants().filter(t => t.id !== tenantId);
  putTenants(all);
  const active = getActiveTenantId();
  if (active === tenantId){
    localStorage.removeItem(K.activeTenantId);
  }
}