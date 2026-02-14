"use client";

import React, { useEffect, useMemo, useState } from "react";
import { EFField } from "../../_components/EFField";
import { EFProcessFrame } from "../../_components/EFProcessFrame";

type Tenant = { id: string; name?: string };
type Factory = { id: string; name?: string; tenantId: string };

function read<T>(k: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function write<T>(k: string, v: T) {
  localStorage.setItem(k, JSON.stringify(v));
}

export default function TenantsFactoriesPage() {
  const [tenantId, setTenantId] = useState("");
  const [tenantName, setTenantName] = useState("");
  const [factoryId, setFactoryId] = useState("");
  const [factoryName, setFactoryName] = useState("");

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [factories, setFactories] = useState<Factory[]>([]);
  const [activeTenant, setActiveTenant] = useState("riyadhstone");

  useEffect(() => {
    const t = read<Tenant[]>("ef_tenants", []);
    const f = read<Factory[]>("ef_factories", []);
    setTenants(Array.isArray(t) ? t : []);
    setFactories(Array.isArray(f) ? f : []);
    setActiveTenant(localStorage.getItem("ef_tenant") || "riyadhstone");
  }, []);

  const tenantFactories = useMemo(() => factories.filter((x) => x.tenantId === activeTenant), [factories, activeTenant]);

  const saveTenant = () => {
    if (!tenantId.trim()) return;
    const next = [...tenants.filter((t) => t.id !== tenantId.trim()), { id: tenantId.trim(), name: tenantName.trim() || undefined }];
    setTenants(next);
    write("ef_tenants", next);
    localStorage.setItem("ef_tenant", tenantId.trim());
    setActiveTenant(tenantId.trim());
    setTenantId("");
    setTenantName("");
  };

  const saveFactory = () => {
    if (!factoryId.trim()) return;
    const next = [
      ...factories.filter((f) => !(f.id === factoryId.trim() && f.tenantId === activeTenant)),
      { id: factoryId.trim(), name: factoryName.trim() || undefined, tenantId: activeTenant },
    ];
    setFactories(next);
    write("ef_factories", next);
    setFactoryId("");
    setFactoryName("");
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-6">
      <div className="rounded-3xl border border-[var(--ef-border)] bg-[var(--ef-panel)] p-6">
        <div className="text-2xl font-semibold">Tenants & Factories</div>
        <div className="mt-1 text-sm opacity-70 whitespace-nowrap">Define the registry foundation (tenant  factories).</div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[var(--ef-border)] bg-black/10 dark:bg-white/5 p-5">
            <div className="text-sm font-semibold mb-3">Create Tenant</div>
            <EFField
              label="Tenant ID"
              value={tenantId}
              onChange={setTenantId}
              placeholder="e.g., riyadhstone"
              hint="Required Data type: English text (no spaces)."
              required
              validator={(v) => /^[a-z0-9-]{3,40}$/i.test(v)}
            />
            <div className="mt-3">
              <EFField
                label="Tenant Name (optional)"
                value={tenantName}
                onChange={setTenantName}
                placeholder="e.g., RiyadhStone"
                hint="Required Data type: English text"
              />
            </div>

            <button onClick={saveTenant} className="ef-clickable mt-4 w-full rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm">
              Save
            </button>

            <div className="mt-4 text-xs opacity-70">Current Tenants</div>
            <div className="mt-2 space-y-2">
              {tenants.length === 0 ? <div className="text-sm opacity-60">No tenants</div> : null}
              {tenants.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    localStorage.setItem("ef_tenant", t.id);
                    setActiveTenant(t.id);
                  }}
                  className={["ef-clickable w-full text-left rounded-xl px-3 py-2 border", t.id === activeTenant ? "border-sky-400/30 bg-sky-500/10" : "border-white/10 bg-black/5 dark:bg-white/5"].join(" ")}
                >
                  <div className="text-sm font-medium">{t.id}</div>
                  <div className="text-xs opacity-70">{t.name || ""}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--ef-border)] bg-black/10 dark:bg-white/5 p-5">
            <div className="text-sm font-semibold mb-3">Create Factory (within tenant)</div>
            <div className="text-xs opacity-70 mb-2">Active tenant: <span className="font-semibold">{activeTenant}</span></div>

            <EFField
              label="Factory ID"
              value={factoryId}
              onChange={setFactoryId}
              placeholder="e.g., riyadhstone-hq"
              hint="Required Data type: English text (no spaces)."
              required
              validator={(v) => /^[a-z0-9-]{3,40}$/i.test(v)}
            />
            <div className="mt-3">
              <EFField
                label="Factory Name (optional)"
                value={factoryName}
                onChange={setFactoryName}
                placeholder="e.g., RiyadhStone HQ"
                hint="Required Data type: English text"
              />
            </div>

            <button onClick={saveFactory} className="ef-clickable mt-4 w-full rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm">
              Save
            </button>

            <div className="mt-4 text-xs opacity-70">Current Factories (tenant: {activeTenant})</div>
            <div className="mt-2 space-y-2">
              {tenantFactories.length === 0 ? <div className="text-sm opacity-60">No factories</div> : null}
              {tenantFactories.map((f) => (
                <div key={f.id} className="rounded-xl px-3 py-2 border border-white/10 bg-black/5 dark:bg-white/5">
                  <div className="text-sm font-medium">{f.id}</div>
                  <div className="text-xs opacity-70">{f.name || ""}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <EFProcessFrame
          from="Admin"
          to="Registry"
          output="Tenant + Factory IDs"
          note="Defining tenant/factory is the foundation. Skipping it causes scattered data and broken permissions later."
        />
      </div>
    </div>
  );
}
