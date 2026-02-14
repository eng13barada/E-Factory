"use client";
import React, { useState } from "react";
import EFAdminTabs from "../../_components/EFAdminTabs";
import EFProcessFrame from "../../_components/EFProcessFrame";

export default function Roles(){
  const [ops, setOps] = useState({ approvals:true, docs:true, tasks:true, kpi:true });

  return (
    <div className="ef-card ef-pad" style={{maxWidth:1200, margin:"0 auto"}}>
      <div className="ef-title">Roles</div>
      <div className="ef-sub">Prototype role model: boundaries + permissions.</div>

      <EFAdminTabs />

      <div className="ef-grid2" style={{marginTop:14}}>
        <div className="ef-card2 ef-pad">
          <b>Admin role (prototype)</b>
          <div className="ef-miniNote">Can define tenant/factory/departments/roles/users. Later: audit enforced.</div>
          <div className="ef-miniNote" style={{marginTop:10}}>Always allowed: registry + governance</div>
        </div>

        <div className="ef-card2 ef-pad">
          <b>Ops role (prototype)</b>
          <div className="ef-miniNote">Approvals, documents, tasks, KPI within scope.</div>

          <div className="ef-row" style={{marginTop:12, flexWrap:"wrap"}}>
            {Object.keys(ops).map((k)=>(
              <button key={k} className="ef-btn" onClick={()=>setOps(v=>({ ...v, [k]: !v[k as keyof typeof v] }))}>
                {k}: {ops[k as keyof typeof ops] ? "ON":"OFF"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{marginTop:14}}>
        <EFProcessFrame from="Admin" to="Governance" output="Role boundaries + access scopes" note="Clear roles prevent mixing client actions with ops actions. This reduces risk and rework." />
      </div>
    </div>
  );
}