type Json = any;

function safeParse(s: string | null, fallback: Json) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export type Density = "rich" | "advanced";

export const Store = {
  getTenantId(): string {
    if (typeof window === "undefined") return "riyadhstone";
    return localStorage.getItem("ef_tenant") || "riyadhstone";
  },
  setTenantId(v: string) { localStorage.setItem("ef_tenant", v); },

  getTheme(): "dark"|"light" {
    if (typeof window === "undefined") return "dark";
    return (localStorage.getItem("ef_theme") as any) || "dark";
  },
  setTheme(v:"dark"|"light"){ localStorage.setItem("ef_theme", v); },

  getLang(): "en"|"ar" {
    if (typeof window === "undefined") return "en";
    return (localStorage.getItem("ef_lang") as any) || "en";
  },
  setLang(v:"en"|"ar"){ localStorage.setItem("ef_lang", v); },

  getDensity(): Density {
    if (typeof window === "undefined") return "rich";
    return (localStorage.getItem("ef_density") as any) || "rich";
  },
  setDensity(v: Density){ localStorage.setItem("ef_density", v); },

  getStandardsProfile(): { selected: string[] }{
    if (typeof window === "undefined") return { selected: [] };
    return safeParse(localStorage.getItem("ef_standards"), { selected: [] });
  },
  setStandardsProfile(v: { selected: string[] }){
    localStorage.setItem("ef_standards", JSON.stringify(v));
  },

  getRegistry(): { tenants: {id:string; name?:string}[]; factories: {tenantId:string; id:string; name?:string}[] }{
    if (typeof window === "undefined") return { tenants: [], factories: [] };
    const raw = localStorage.getItem("ef_registry");
    return safeParse(raw, { tenants: [], factories: [] });
  },
  setRegistry(v: any){
    localStorage.setItem("ef_registry", JSON.stringify(v));
  },
};