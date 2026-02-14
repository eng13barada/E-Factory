"use client";

import { useEffect, useMemo, useState } from "react";

type ApiResp<T> = { ok: boolean; data?: T; error?: string };

type Tenant = {
  id: string;
  tenant: string;
  tenantId: string;
  name: string;
  status: "active" | "inactive";
};

type Factory = {
  id: string;
  tenant: string;
  tenantId: string;
  name: string;
  location: string;
  status: "active" | "inactive";
};

async function apiGet<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  const json = (await res.json()) as ApiResp<T>;
  if (!json.ok) throw new Error(json.error || "Request failed");
  return json.data as T;
}

async function apiSend<T>(url: string, method: "POST" | "PUT", body: any): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json()) as ApiResp<T>;
  if (!json.ok) throw new Error(json.error || "Request failed");
  return json.data as T;
}

async function apiDelete<T>(url: string): Promise<T> {
  const res = await fetch(url, { method: "DELETE" });
  const json = (await res.json()) as ApiResp<T>;
  if (!json.ok) throw new Error(json.error || "Request failed");
  return json.data as T;
}

export default function AdminClient() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [factories, setFactories] = useState<Factory[]>([]);
  const [tenantSel, setTenantSel] = useState<string>("");

  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Tenant form
  const [tTenantId, setTTenantId] = useState("riyadhstone");
  const [tName, setTName] = useState("RiyadhStone");
  const [tStatus, setTStatus] = useState<"active" | "inactive">("active");

  // Factory form
  const [fId, setFId] = useState("riyadhstone-hq");
  const [fName, setFName] = useState("RiyadhStone HQ Factory");
  const [fLoc, setFLoc] = useState("Riyadh, KSA");
  const [fStatus, setFStatus] = useState<"active" | "inactive">("active");

  const selectedTenant = useMemo(() => {
    const k = (tenantSel || "").trim();
    if (!k) return null;
    return tenants.find(t => t.tenantId === k || t.id === k) || null;
  }, [tenantSel, tenants]);

  async function refreshTenants(selectFirst = false) {
    const data = await apiGet<Tenant[]>("/api/efactory/tenants");
    setTenants(data);
    if (selectFirst) {
      const first = data?.[0]?.tenantId || data?.[0]?.id || "";
      setTenantSel(first);
    }
  }

  async function refreshFactories(tKey: string) {
    if (!tKey) {
      setFactories([]);
      return;
    }
    const data = await apiGet<Factory[]>(`/api/efactory/factories?tenant=${encodeURIComponent(tKey)}`);
    setFactories(data);
  }

  useEffect(() => {
    (async () => {
      try {
        setBusy(true);
        await refreshTenants(true);
      } catch (e: any) {
        setMsg({ kind: "err", text: e?.message ?? "Failed to load tenants" });
      } finally {
        setBusy(false);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        if (!tenantSel) return;
        setBusy(true);
        await refreshFactories(tenantSel);
      } catch (e: any) {
        setMsg({ kind: "err", text: e?.message ?? "Failed to load factories" });
      } finally {
        setBusy(false);
      }
    })();
  }, [tenantSel]);

  async function onUpsertTenant() {
    try {
      setBusy(true);
      setMsg(null);
      await apiSend<Tenant>("/api/efactory/tenants", "POST", {
        tenantId: tTenantId,
        tenant: tTenantId,
        name: tName,
        status: tStatus,
      });
      await refreshTenants(false);
      setTenantSel(tTenantId.trim().toLowerCase());
      setMsg({ kind: "ok", text: "Tenant saved." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to save tenant" });
    } finally {
      setBusy(false);
    }
  }

  async function onDeleteTenant(id: string) {
    const yes = confirm(`Delete tenant "${id}"?\n\nTip: choose OK to delete ONLY tenant (no cascade).`);
    if (!yes) return;
    try {
      setBusy(true);
      setMsg(null);
      await apiDelete(`/api/efactory/tenants?id=${encodeURIComponent(id)}&cascade=0`);
      await refreshTenants(true);
      setMsg({ kind: "ok", text: "Tenant deleted." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to delete tenant" });
    } finally {
      setBusy(false);
    }
  }

  async function onDeleteTenantCascade(id: string) {
    const yes = confirm(`Delete tenant "${id}" AND cascade delete its factories?`);
    if (!yes) return;
    try {
      setBusy(true);
      setMsg(null);
      await apiDelete(`/api/efactory/tenants?id=${encodeURIComponent(id)}&cascade=1`);
      await refreshTenants(true);
      setMsg({ kind: "ok", text: "Tenant deleted (cascade applied)." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to delete tenant (cascade)" });
    } finally {
      setBusy(false);
    }
  }

  async function onUpsertFactory() {
    try {
      if (!tenantSel) throw new Error("Select a tenant first.");
      setBusy(true);
      setMsg(null);
      await apiSend<Factory>("/api/efactory/factories", "POST", {
        tenantId: tenantSel,
        tenant: tenantSel,
        id: fId,
        name: fName,
        location: fLoc,
        status: fStatus,
      });
      await refreshFactories(tenantSel);
      setMsg({ kind: "ok", text: "Factory saved." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to save factory" });
    } finally {
      setBusy(false);
    }
  }

  async function onDeleteFactory(id: string) {
    const yes = confirm(`Delete factory "${id}"?`);
    if (!yes) return;
    try {
      setBusy(true);
      setMsg(null);
      await apiDelete(`/api/efactory/factories?id=${encodeURIComponent(id)}`);
      if (tenantSel) await refreshFactories(tenantSel);
      setMsg({ kind: "ok", text: "Factory deleted." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to delete factory" });
    } finally {
      setBusy(false);
    }
  }

  async function quickEditTenant(t: Tenant) {
    const name = prompt("Tenant Name:", t.name);
    if (name === null) return;
    const status = prompt('Status ("active" or "inactive"):', t.status) as any;
    try {
      setBusy(true);
      setMsg(null);
      await apiSend<Tenant>("/api/efactory/tenants", "PUT", {
        tenantId: t.tenantId,
        tenant: t.tenant,
        name: name.trim(),
        status: status === "inactive" ? "inactive" : "active",
      });
      await refreshTenants(false);
      setMsg({ kind: "ok", text: "Tenant updated." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to update tenant" });
    } finally {
      setBusy(false);
    }
  }

  async function quickEditFactory(f: Factory) {
    const name = prompt("Factory Name:", f.name);
    if (name === null) return;
    const location = prompt("Location:", f.location);
    if (location === null) return;
    const status = prompt('Status ("active" or "inactive"):', f.status) as any;
    try {
      setBusy(true);
      setMsg(null);
      await apiSend<Factory>("/api/efactory/factories", "PUT", {
        tenantId: f.tenantId,
        tenant: f.tenant,
        id: f.id,
        name: name.trim(),
        location: location.trim(),
        status: status === "inactive" ? "inactive" : "active",
      });
      if (tenantSel) await refreshFactories(tenantSel);
      setMsg({ kind: "ok", text: "Factory updated." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to update factory" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 px-10 py-14">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">E-Factory Admin</h1>
            <p className="mt-2 text-sm text-zinc-400">
              CRUD: Tenants & Factories (dev registry)
            </p>
          </div>

          <div className="text-xs text-zinc-400">
            {busy ? "Working..." : "Ready"}
          </div>
        </div>

        {msg && (
          <div
            className={`mt-6 rounded-xl border px-4 py-3 text-sm ${
              msg.kind === "ok"
                ? "border-emerald-900/60 bg-emerald-950/25 text-emerald-200"
                : "border-rose-900/60 bg-rose-950/25 text-rose-200"
            }`}
          >
            {msg.text}
          </div>
        )}

        {/* Tenant selector */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <label className="text-sm text-zinc-300">Tenant</label>
          <select
            value={tenantSel}
            onChange={(e) => setTenantSel(e.target.value)}
            className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
          >
            {tenants.length === 0 ? (
              <option value="">(no tenants)</option>
            ) : (
              tenants.map(t => (
                <option key={t.id} value={t.tenantId}>{t.tenantId}  {t.name}</option>
              ))
            )}
          </select>

          <button
            onClick={() => refreshTenants(false)}
            className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm hover:bg-zinc-900/30"
          >
            Refresh
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tenants panel */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Tenants</h2>
              <span className="text-xs text-zinc-400">{tenants.length}</span>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                value={tTenantId}
                onChange={(e) => setTTenantId(e.target.value)}
                placeholder="tenantId (e.g. riyadhstone)"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <input
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                placeholder="name"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <select
                value={tStatus}
                onChange={(e) => setTStatus(e.target.value as any)}
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              >
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={onUpsertTenant}
                className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm hover:bg-zinc-900/30"
              >
                Save Tenant
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-zinc-900">
              <table className="w-full text-sm">
                <thead className="bg-zinc-950/70 text-zinc-400">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">tenantId</th>
                    <th className="px-4 py-3 text-left font-medium">name</th>
                    <th className="px-4 py-3 text-left font-medium">status</th>
                    <th className="px-4 py-3 text-left font-medium">actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tenants.length === 0 ? (
                    <tr>
                      <td className="px-4 py-4 text-zinc-500" colSpan={4}>No tenants found.</td>
                    </tr>
                  ) : (
                    tenants.map(t => (
                      <tr key={t.id} className="hover:bg-zinc-900/30">
                        <td className="px-4 py-3 font-mono text-xs text-zinc-300">{t.tenantId}</td>
                        <td className="px-4 py-3">{t.name}</td>
                        <td className="px-4 py-3 text-zinc-400">{t.status}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => { setTenantSel(t.tenantId); }}
                              className="text-xs underline text-zinc-300 hover:text-white"
                            >
                              Select
                            </button>
                            <button
                              onClick={() => quickEditTenant(t)}
                              className="text-xs underline text-zinc-300 hover:text-white"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => onDeleteTenant(t.tenantId)}
                              className="text-xs underline text-rose-300 hover:text-rose-200"
                            >
                              Delete
                            </button>
                            <button
                              onClick={() => onDeleteTenantCascade(t.tenantId)}
                              className="text-xs underline text-rose-300 hover:text-rose-200"
                            >
                              Delete+Cascade
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4">
              <a
                href="/api/efactory/tenants"
                target="_blank"
                className="text-xs text-zinc-400 underline hover:text-zinc-200"
              >
                Open tenants API
              </a>
            </div>
          </div>

          {/* Factories panel */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">
                Factories {selectedTenant ? `(tenant=${selectedTenant.tenantId})` : ""}
              </h2>
              <span className="text-xs text-zinc-400">{factories.length}</span>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                value={fId}
                onChange={(e) => setFId(e.target.value)}
                placeholder="factory id (e.g. riyadhstone-hq)"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <input
                value={fName}
                onChange={(e) => setFName(e.target.value)}
                placeholder="factory name"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <input
                value={fLoc}
                onChange={(e) => setFLoc(e.target.value)}
                placeholder="location"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <select
                value={fStatus}
                onChange={(e) => setFStatus(e.target.value as any)}
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              >
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={onUpsertFactory}
                className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm hover:bg-zinc-900/30"
              >
                Save Factory
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-zinc-900">
              <table className="w-full text-sm">
                <thead className="bg-zinc-950/70 text-zinc-400">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">id</th>
                    <th className="px-4 py-3 text-left font-medium">name</th>
                    <th className="px-4 py-3 text-left font-medium">location</th>
                    <th className="px-4 py-3 text-left font-medium">status</th>
                    <th className="px-4 py-3 text-left font-medium">actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tenantSel && factories.length === 0 ? (
                    <tr>
                      <td className="px-4 py-4 text-zinc-500" colSpan={5}>No factories found.</td>
                    </tr>
                  ) : (
                    factories.map(f => (
                      <tr key={f.id} className="hover:bg-zinc-900/30">
                        <td className="px-4 py-3 font-mono text-xs text-zinc-300">{f.id}</td>
                        <td className="px-4 py-3">{f.name}</td>
                        <td className="px-4 py-3 text-zinc-400">{f.location}</td>
                        <td className="px-4 py-3 text-zinc-400">{f.status}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => quickEditFactory(f)}
                              className="text-xs underline text-zinc-300 hover:text-white"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => onDeleteFactory(f.id)}
                              className="text-xs underline text-rose-300 hover:text-rose-200"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4">
              <a
                href={tenantSel ? `/api/efactory/factories?tenant=${encodeURIComponent(tenantSel)}` : "/api/efactory/factories"}
                target="_blank"
                className="text-xs text-zinc-400 underline hover:text-zinc-200"
              >
                Open factories API
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 text-xs text-zinc-500">
          Notes: Delete+Cascade will remove factories bound to the tenantId/tenant key.
        </div>
      </div>
    </div>
  );
}
