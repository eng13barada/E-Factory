import type { Tenant, Factory } from "@/types/efactory";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} for ${url}: ${text}`);
  }
  return (await res.json()) as T;
}

export async function getTenants(): Promise<Tenant[]> {
  const payload = await fetchJson<{ ok: boolean; data: Tenant[] }>("/api/efactory/tenants");
  return payload.data ?? [];
}

export async function getFactories(tenant: string): Promise<Factory[]> {
  const payload = await fetchJson<{ ok: boolean; data: Factory[] }>(`/api/efactory/factories?tenant=${encodeURIComponent(tenant)}`);
  return payload.data ?? [];
}
