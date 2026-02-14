"use client";
import React, { useEffect, useMemo, useState } from "react";
import EFAdminTabs from "../../_components/EFAdminTabs";
import EFProcessFrame from "../../_components/EFProcessFrame";
import { Store } from "../../_lib/store";
import { DEPTS } from "../../_lib/depts";

export default function AdminDepartments(){
  const [tenantId, setTenantId] = useState("riyadhstone");
  const [factoryId, setFactoryId] = useState("riyadhstone-hq");
  const [factories, setFactories] = useState<any[]>([]);

  useEffect(()=>{
    const r = Store.getRegistry();
    setTenantId(Store.getTenantId());
    setFactories(Array.isArray(r.factories) ? r.factories : []);
  },[]);

  const tenantFactories = useMemo(()=>{
    return factories.filter((f:any)=>f.tenantId===tenantId);
  },[factories,tenantId]);

  return (
    <div className="ef-card ef-pad" style={{maxWidth:1200, margin:"0 auto"}}>
      <div className="ef-title">Departments</div>
      <div className="ef-sub">Create the 12 departments to unlock workflows (prototype).</div>

      <EFAdminTabs />

      <div className="ef-card2 ef-pad" style={{marginTop:14}}>
        <b>Scope</b>
        <div className="ef-grid2" style={{marginTop:10}}>
          <div>
            <div className="ef-miniNote">Tenant</div>
            <input className="ef-input ef-required" value={tenantId} onChange={(e)=>setTenantId(e.target.value)} />
            <div className="ef-miniNote">Required Data type: English text</div>
          </div>
          <div>
            <div className="ef-miniNote">Factory</div>
            <select className="ef-select ef-required" value={factoryId} onChange={(e)=>setFactoryId(e.target.value)}>
              <option value="riyadhstone-hq">Select factory</option>
              {tenantFactories.map((f:any)=>(<option key={f.id} value={f.id}>{f.id}</option>))}
            </select>
            <div className="ef-miniNote">Required Data type: Select</div>
          </div>
        </div>
      </div>

      <div className="ef-card2 ef-pad" style={{marginTop:14}}>
        <b>Departments list (locked set)</b>
        <div className="ef-miniNote">IDs are standardized for cross-tenant analytics.</div>
        <div className="ef-row" style={{marginTop:12, flexWrap:"wrap"}}>
          {DEPTS.map(d=>(
            <div key={d.id} className="ef-pill" title={d.short} style={{cursor:"default"}}>
              <span className="k">{d.id}</span>
              <span className="v">{d.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{marginTop:14}}>
        <EFProcessFrame from="Admin" to="Structure" output="Departments registry (12)" note="Departments are your routing skeleton. Without them, requests/approvals/tasks lose accountability." />
      </div>
    </div>
  );
}