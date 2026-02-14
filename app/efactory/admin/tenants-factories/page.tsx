"use client";
import React, { useEffect, useMemo, useState } from "react";
import EFAdminTabs from "../../_components/EFAdminTabs";
import EFProcessFrame from "../../_components/EFProcessFrame";
import { Store } from "../../_lib/store";

export default function TenantsFactories(){
  const [tenantId, setTenantId] = useState("riyadhstone");
  const [tenantName, setTenantName] = useState("RiyadhStone");
  const [factoryId, setFactoryId] = useState("riyadhstone-hq");
  const [factoryName, setFactoryName] = useState("RiyadhStone HQ");
  const [registry, setRegistry] = useState<{tenants:any[]; factories:any[]}>({tenants:[], factories:[]});

  useEffect(()=>{
    setRegistry(Store.getRegistry());
    setTenantId(Store.getTenantId());
  },[]);

  const currentFactories = useMemo(()=>{
    return (registry.factories || []).filter((f:any)=>f.tenantId===tenantId);
  },[registry,tenantId]);

  function saveTenant(){
    const r = Store.getRegistry();
    const exists = (r.tenants||[]).some((t:any)=>t.id===tenantId);
    const tenants = exists ? r.tenants : [...(r.tenants||[]), { id: tenantId, name: tenantName }];
    const out = { ...r, tenants };
    Store.setRegistry(out);
    Store.setTenantId(tenantId);
    setRegistry(out);
    alert("Tenant saved (prototype).");
  }

  function saveFactory(){
    const r = Store.getRegistry();
    const exists = (r.factories||[]).some((f:any)=>f.id===factoryId && f.tenantId===tenantId);
    const factories = exists ? r.factories : [...(r.factories||[]), { tenantId, id: factoryId, name: factoryName }];
    const out = { ...r, factories };
    Store.setRegistry(out);
    setRegistry(out);
    alert("Factory saved (prototype).");
  }

  return (
    <div className="ef-card ef-pad" style={{maxWidth:1200, margin:"0 auto"}}>
      <div className="ef-title">Tenants & Factories</div>
      <div className="ef-sub">Define the registry foundation (tenant factories).</div>

      <EFAdminTabs />

      <div className="ef-grid2" style={{marginTop:14}}>
        <div className="ef-card2 ef-pad">
          <b>Create Tenant</b>
          <div className="ef-miniNote" style={{marginTop:10}}>Tenant ID</div>
          <input className="ef-input ef-required" value={tenantId} onChange={(e)=>setTenantId(e.target.value)} placeholder="tenant ID (e.g., riyadhstone)" />
          <div className="ef-miniNote">Required Data type: English text  Example: riyadhstone</div>

          <div className="ef-miniNote" style={{marginTop:10}}>Tenant Name (optional)</div>
          <input className="ef-input" value={tenantName} onChange={(e)=>setTenantName(e.target.value)} placeholder="Tenant Name (optional)" />
          <div className="ef-miniNote">Optional: English/Arabic text</div>

          <div className="ef-row" style={{marginTop:12, justifyContent:"flex-end"}}>
            <button className="ef-btn primary" onClick={saveTenant}>Save</button>
          </div>

          <div className="ef-sep"></div>
          <b>Current Tenants</b>
          <div className="ef-miniNote">{(registry.tenants||[]).length ? registry.tenants.map((t:any)=>t.id).join(", ") : "No tenants"}</div>
        </div>

        <div className="ef-card2 ef-pad">
          <b>Create Factory (within tenant)</b>
          <div className="ef-miniNote" style={{marginTop:10}}>Factory ID</div>
          <input className="ef-input ef-required" value={factoryId} onChange={(e)=>setFactoryId(e.target.value)} placeholder="factory ID (e.g., riyadhstone-hq)" />
          <div className="ef-miniNote">Required Data type: English text</div>

          <div className="ef-miniNote" style={{marginTop:10}}>Factory Name (optional)</div>
          <input className="ef-input" value={factoryName} onChange={(e)=>setFactoryName(e.target.value)} placeholder="Factory Name (optional)" />
          <div className="ef-miniNote">Optional: English/Arabic text</div>

          <div className="ef-row" style={{marginTop:12, justifyContent:"flex-end"}}>
            <button className="ef-btn primary" onClick={saveFactory}>Save</button>
          </div>

          <div className="ef-sep"></div>
          <b>Current Factories (tenant: {tenantId})</b>
          <div className="ef-miniNote">{currentFactories.length ? currentFactories.map((f:any)=>f.id).join(", ") : "No factories"}</div>
        </div>
      </div>

      <div style={{marginTop:14}}>
        <EFProcessFrame from="Admin" to="Registry" output="Tenant + Factory IDs" note="Defining tenant/factory is the foundation. Skipping it creates scattered data later." />
      </div>
    </div>
  );
}